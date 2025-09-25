#!/usr/bin/env node

/**
 * 涂料机器人项目专属管理脚本（简化版）
 * 只保留核心的Word文档生成功能
 */

const path = require('path');
const fs = require('fs-extra');
const { spawn } = require('child_process');

// 项目根目录
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const CURRENT_DIR = __dirname;

/**
 * 运行通用文档生成器
 */
function runUniversalGenerator(args = []) {
  return new Promise((resolve, reject) => {
    const child = spawn('node', [path.join(PROJECT_ROOT, 'src/index.js'), ...args], {
      stdio: 'inherit',
      cwd: PROJECT_ROOT
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`文档生成失败，退出码: ${code}`));
      }
    });

    child.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * 主要生成函数
 */
async function generateDocument() {
  try {
    console.log('🚀 涂料机器人权限分配文档生成器');
    console.log('=' .repeat(50));

    // 检查配置文件
    const configPath = path.join(CURRENT_DIR, 'config.json');
    if (!await fs.pathExists(configPath)) {
      console.error('❌ 未找到 config.json 配置文件');
      console.log('请确保在 weijian/tuliao/ 目录下运行此脚本');
      return;
    }

    const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
    console.log(`📄 项目: ${config.title}`);
    console.log(`📊 图片数量: ${config.images.length}`);

    // 检查图片文件
    console.log('🔍 检查图片文件...');
    let missingCount = 0;
    for (const img of config.images) {
      const imgPath = path.join(CURRENT_DIR, img.path);
      if (!await fs.pathExists(imgPath)) {
        if (missingCount === 0) {
          console.warn('⚠️  发现缺失的图片文件:');
        }
        console.warn(`   - ${img.path}`);
        missingCount++;
      }
    }

    if (missingCount > 0) {
      console.log(`\n⚠️  有 ${missingCount} 个图片文件缺失，但仍会继续生成文档`);
    } else {
      console.log('✅ 所有图片文件完整');
    }

    // 生成文档
    console.log('\n🔄 正在生成Word文档...');
    
    const args = ['generate', '-p', CURRENT_DIR];
    await runUniversalGenerator(args);

    console.log('\n✅ 文档生成完成!');
    
    // 显示生成的文件位置
    const outputFile = `${config.title.replace(/[<>:"/\\|?*]/g, '_')}.docx`;
    const outputPath = path.join(CURRENT_DIR, outputFile);
    console.log(`📁 文档位置: ${outputPath}`);
    console.log(`📋 文档包含: ${config.images.length} 个功能界面的权限分配模板`);
    console.log('\n💡 使用说明:');
    console.log('   1. 打开生成的Word文档');
    console.log('   2. 在每个功能界面下方填写三个权限级别的具体权限范围');
    console.log('   3. 保存文档用于团队讨论和权限管理');

  } catch (error) {
    console.error('\n❌ 文档生成失败:', error.message);
    process.exit(1);
  }
}

// 直接运行生成功能
if (require.main === module) {
  generateDocument();
}