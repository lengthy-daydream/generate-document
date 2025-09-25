const { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType, SectionType } = require('docx');
const fs = require('fs-extra');
const path = require('path');
const sizeOf = require('image-size');

/**
 * 根据项目配置生成Word文档
 * @param {Object} projectConfig - 项目配置对象
 * @param {string} projectConfig.title - 文档标题
 * @param {string} projectConfig.description - 项目描述
 * @param {Array} projectConfig.images - 图片配置数组，每个元素包含 {path, title, description}
 * @param {string} outputPath - 输出文件路径
 * @param {string} projectDir - 项目目录路径
 */
async function generateWordDocument(projectConfig, outputPath, projectDir) {
  const { title, description, images = [] } = projectConfig;

  const children = [];

  // 添加文档标题
  children.push(
    new Paragraph({
      text: title,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 }
    })
  );

  // 添加项目描述（如果有的话）
  if (description) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: description,
            size: 24,
            color: '333333'
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 }
      })
    );
  }

  // 添加生成信息
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `生成时间: ${new Date().toLocaleString('zh-CN')}`,
          size: 20,
          color: '666666'
        })
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 }
    })
  );

  // 处理每张图片
  for (let i = 0; i < images.length; i++) {
    const imageConfig = images[i];
    const imagePath = path.resolve(projectDir, imageConfig.path);
    const imageTitle = imageConfig.title || path.basename(imagePath, path.extname(imagePath));
    const imageDescription = imageConfig.description || '';
    
    try {
      // 检查文件是否存在
      if (!await fs.pathExists(imagePath)) {
        console.warn(`⚠️  图片文件不存在: ${imagePath}`);
        continue;
      }

      // 读取图片文件并转换为base64
      const imageBuffer = await fs.readFile(imagePath);
      const base64Image = imageBuffer.toString('base64');
      
      // 获取图片尺寸
      const dimensions = sizeOf(imageBuffer);
      
      // 计算合适的显示尺寸（保持比例，最大宽度800像素，提高清晰度）
      const maxWidth = 800;
      const maxHeight = 600;
      let width = dimensions.width;
      let height = dimensions.height;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      // 添加图片编号和标题
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${i + 1}. ${imageTitle}`,
              bold: true,
              size: 28
            })
          ],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 }
        })
      );

      // 添加图片 (使用base64内嵌)
      children.push(
        new Paragraph({
          children: [
            new ImageRun({
              data: imageBuffer, // docx库会自动处理base64内嵌
              transformation: {
                width: width,
                height: height
              }
            })
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 300 }
        })
      );

      // 添加权限分配编辑区域
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: '权限分配:',
              bold: true,
              size: 24,
              color: '333333'
            })
          ],
          spacing: { before: 200, after: 100 }
        })
      );

      // 管理员权限
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: '管理员: ',
              bold: true,
              size: 20,
              color: 'FF0000'
            }),
            new TextRun({
              text: '______________________________________________________',
              size: 20,
              color: 'CCCCCC'
            })
          ],
          spacing: { after: 100 }
        })
      );

      // 超级操机手权限
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: '超级操机手: ',
              bold: true,
              size: 20,
              color: 'FF8C00'
            }),
            new TextRun({
              text: '______________________________________________________',
              size: 20,
              color: 'CCCCCC'
            })
          ],
          spacing: { after: 100 }
        })
      );

      // 操机手权限
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: '操机手: ',
              bold: true,
              size: 20,
              color: '008000'
            }),
            new TextRun({
              text: '______________________________________________________',
              size: 20,
              color: 'CCCCCC'
            })
          ],
          spacing: { after: 300 }
        })
      );

      // 添加分页符（除了最后一张图片）
      if (i < images.length - 1) {
        children.push(
          new Paragraph({
            children: [],
            pageBreakBefore: true
          })
        );
      }

    } catch (error) {
      console.error(`❌ 处理图片时出错 ${imagePath}:`, error.message);
      
      // 添加错误信息到文档
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${i + 1}. ${imageTitle} (处理失败)`,
              bold: true,
              size: 28,
              color: 'FF0000'
            })
          ],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 }
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `错误: ${error.message}`,
              italics: true,
              size: 22,
              color: 'FF0000'
            })
          ],
          spacing: { after: 400 }
        })
      );
    }
  }

  // 创建文档
  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: 720,    // 0.5 inches
            right: 720,
            bottom: 720,
            left: 720
          }
        }
      },
      children: children
    }],
    creator: 'Universal Image Document Generator',
    title: title,
    description: `${description || `包含 ${images.length} 张图片的文档`}`,
    lastModifiedBy: 'Universal Image Document Generator'
  });

  // 确保输出目录存在
  const outputDir = path.dirname(outputPath);
  await fs.ensureDir(outputDir);

  // 生成并保存文档
  const buffer = await Packer.toBuffer(doc);
  await fs.writeFile(outputPath, buffer);
  
  return {
    success: true,
    outputPath: path.resolve(outputPath),
    imagesProcessed: images.length
  };
}

/**
 * 读取项目配置文件
 * @param {string} configPath - 配置文件路径
 * @returns {Object} 项目配置对象
 */
async function loadProjectConfig(configPath) {
  try {
    if (!await fs.pathExists(configPath)) {
      throw new Error(`配置文件不存在: ${configPath}`);
    }

    const configContent = await fs.readFile(configPath, 'utf8');
    const config = JSON.parse(configContent);

    // 验证配置格式
    if (!config.title) {
      throw new Error('配置文件缺少 title 字段');
    }

    if (!config.images || !Array.isArray(config.images)) {
      throw new Error('配置文件缺少 images 数组字段');
    }

    // 验证每个图片配置
    for (let i = 0; i < config.images.length; i++) {
      const img = config.images[i];
      if (!img.path) {
        throw new Error(`图片配置 ${i} 缺少 path 字段`);
      }
    }

    return config;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`配置文件格式错误: ${error.message}`);
    }
    throw error;
  }
}

/**
 * 创建示例配置文件
 * @param {string} configPath - 配置文件路径
 * @param {string} projectName - 项目名称
 */
async function createExampleConfig(configPath, projectName = '示例项目') {
  const exampleConfig = {
    title: projectName,
    description: '这是一个示例项目，展示如何使用通用图片文档生成器。',
    images: [
      {
        path: 'images/screenshot1.png',
        title: '主界面截图',
        description: '应用程序的主界面，显示了主要功能和导航菜单。'
      },
      {
        path: 'images/screenshot2.png',
        title: '功能页面',
        description: '核心功能页面的详细展示。'
      }
    ]
  };

  await fs.writeFile(configPath, JSON.stringify(exampleConfig, null, 2), 'utf8');
  return exampleConfig;
}

module.exports = {
  generateWordDocument,
  loadProjectConfig,
  createExampleConfig
};
