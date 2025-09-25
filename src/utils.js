const fs = require('fs-extra');
const path = require('path');

/**
 * 支持的图片格式
 */
const SUPPORTED_IMAGE_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.tiff', '.tif'
];

/**
 * 验证文件夹是否存在且可访问
 * @param {string} folderPath - 文件夹路径
 * @returns {boolean} 是否有效
 */
function validateFolder(folderPath) {
  try {
    return fs.existsSync(folderPath) && fs.statSync(folderPath).isDirectory();
  } catch (error) {
    return false;
  }
}

/**
 * 检查文件是否为支持的图片格式
 * @param {string} filePath - 文件路径
 * @returns {boolean} 是否为支持的图片格式
 */
function isSupportedImageFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return SUPPORTED_IMAGE_EXTENSIONS.includes(ext);
}

/**
 * 从文件夹中获取所有图片文件
 * @param {string} folderPath - 文件夹路径
 * @param {boolean} recursive - 是否递归搜索子文件夹
 * @returns {Promise<string[]>} 图片文件路径数组
 */
async function getImagesFromFolder(folderPath, recursive = false) {
  const images = [];
  
  try {
    const items = await fs.readdir(folderPath);
    
    for (const item of items) {
      const itemPath = path.join(folderPath, item);
      const stat = await fs.stat(itemPath);
      
      if (stat.isFile() && isSupportedImageFile(item)) {
        images.push(itemPath);
      } else if (stat.isDirectory() && recursive) {
        const subImages = await getImagesFromFolder(itemPath, recursive);
        images.push(...subImages);
      }
    }
    
    // 按文件名排序
    images.sort((a, b) => {
      const nameA = path.basename(a).toLowerCase();
      const nameB = path.basename(b).toLowerCase();
      return nameA.localeCompare(nameB, 'zh-CN', { numeric: true });
    });
    
  } catch (error) {
    console.error('读取文件夹时出错:', error.message);
    throw error;
  }
  
  return images;
}

/**
 * 获取文件信息
 * @param {string} filePath - 文件路径
 * @returns {Promise<Object>} 文件信息对象
 */
async function getFileInfo(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return {
      path: filePath,
      name: path.basename(filePath),
      extension: path.extname(filePath),
      size: stat.size,
      modified: stat.mtime,
      created: stat.birthtime
    };
  } catch (error) {
    throw new Error(`获取文件信息失败: ${error.message}`);
  }
}

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string} 格式化的大小字符串
 */
function formatFileSize(bytes) {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * 生成默认的输出文件名
 * @param {string} baseName - 基础名称
 * @returns {string} 输出文件名
 */
function generateOutputFileName(baseName = 'document') {
  const timestamp = new Date().toISOString()
    .replace(/[:.]/g, '-')
    .replace('T', '_')
    .substring(0, 19);
  return `${baseName}_${timestamp}.docx`;
}

/**
 * 清理文件名（移除特殊字符）
 * @param {string} fileName - 原始文件名
 * @returns {string} 清理后的文件名
 */
function sanitizeFileName(fileName) {
  return fileName
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .trim();
}

/**
 * 获取文件夹统计信息
 * @param {string} folderPath - 文件夹路径
 * @returns {Promise<Object>} 统计信息
 */
async function getFolderStats(folderPath) {
  const images = await getImagesFromFolder(folderPath);
  let totalSize = 0;
  
  for (const imagePath of images) {
    try {
      const stat = await fs.stat(imagePath);
      totalSize += stat.size;
    } catch (error) {
      console.warn(`无法获取文件大小: ${imagePath}`);
    }
  }
  
  return {
    totalImages: images.length,
    totalSize: totalSize,
    formattedSize: formatFileSize(totalSize),
    supportedExtensions: SUPPORTED_IMAGE_EXTENSIONS
  };
}

/**
 * 项目配置文件名
 */
const PROJECT_CONFIG_NAMES = ['project.json', 'config.json', 'document.json'];

/**
 * 查找目录中的项目配置文件
 * @param {string} dirPath - 目录路径
 * @returns {Promise<string|null>} 配置文件路径，如果没找到则返回null
 */
async function findProjectConfig(dirPath) {
  for (const configName of PROJECT_CONFIG_NAMES) {
    const configPath = path.join(dirPath, configName);
    if (await fs.pathExists(configPath)) {
      return configPath;
    }
  }
  return null;
}

/**
 * 扫描目录查找所有项目配置
 * @param {string} rootDir - 根目录路径
 * @param {number} maxDepth - 最大扫描深度
 * @returns {Promise<Array>} 项目配置信息数组
 */
async function findAllProjects(rootDir, maxDepth = 2) {
  const projects = [];

  async function scanDirectory(dirPath, currentDepth) {
    if (currentDepth > maxDepth) return;

    try {
      const items = await fs.readdir(dirPath);
      
      // 检查当前目录是否有配置文件
      const configPath = await findProjectConfig(dirPath);
      if (configPath) {
        projects.push({
          configPath: configPath,
          projectDir: dirPath,
          projectName: path.basename(dirPath)
        });
      }

      // 递归扫描子目录
      for (const item of items) {
        const itemPath = path.join(dirPath, item);
        const stat = await fs.stat(itemPath);
        
        if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
          await scanDirectory(itemPath, currentDepth + 1);
        }
      }
    } catch (error) {
      console.warn(`扫描目录时出错 ${dirPath}:`, error.message);
    }
  }

  await scanDirectory(rootDir, 0);
  return projects;
}

/**
 * 验证项目目录结构
 * @param {string} projectDir - 项目目录路径
 * @returns {Promise<Object>} 验证结果
 */
async function validateProjectStructure(projectDir) {
  const result = {
    valid: true,
    errors: [],
    warnings: [],
    configPath: null,
    imageCount: 0
  };

  // 检查配置文件
  const configPath = await findProjectConfig(projectDir);
  if (!configPath) {
    result.valid = false;
    result.errors.push('未找到项目配置文件 (project.json, config.json, 或 document.json)');
    return result;
  }

  result.configPath = configPath;

  try {
    // 读取配置文件
    const configContent = await fs.readFile(configPath, 'utf8');
    const config = JSON.parse(configContent);

    // 验证配置字段
    if (!config.title) {
      result.errors.push('配置文件缺少 title 字段');
    }

    if (!config.images || !Array.isArray(config.images)) {
      result.errors.push('配置文件缺少 images 数组字段');
    } else {
      result.imageCount = config.images.length;

      // 检查每个图片文件是否存在
      for (let i = 0; i < config.images.length; i++) {
        const img = config.images[i];
        if (!img.path) {
          result.errors.push(`图片配置 ${i} 缺少 path 字段`);
          continue;
        }

        const imagePath = path.resolve(projectDir, img.path);
        if (!await fs.pathExists(imagePath)) {
          result.warnings.push(`图片文件不存在: ${img.path}`);
        }
      }
    }

    if (result.errors.length > 0) {
      result.valid = false;
    }

  } catch (error) {
    result.valid = false;
    result.errors.push(`配置文件格式错误: ${error.message}`);
  }

  return result;
}

module.exports = {
  validateFolder,
  isSupportedImageFile,
  getImagesFromFolder,
  getFileInfo,
  formatFileSize,
  generateOutputFileName,
  sanitizeFileName,
  getFolderStats,
  findProjectConfig,
  findAllProjects,
  validateProjectStructure,
  SUPPORTED_IMAGE_EXTENSIONS,
  PROJECT_CONFIG_NAMES
};
