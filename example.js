// 示例：如何在其他 Node.js 项目中使用通用文档生成器

const { generateWordDocument, loadProjectConfig, createExampleConfig } = require('./src/generator');
const { findAllProjects, validateProjectStructure } = require('./src/utils');
const path = require('path');
const fs = require('fs-extra');

// 示例1: 基于项目配置生成文档
async function exampleGenerateFromProject() {
  try {
    const projectDir = './examples/web-app-demo';
    
    console.log('📋 验证项目结构...');
    const validation = await validateProjectStructure(projectDir);
    
    if (!validation.valid) {
      console.error('❌ 项目配置无效:', validation.errors);
      return;
    }

    console.log('📖 加载项目配置...');
    const config = await loadProjectConfig(validation.configPath);
    
    console.log('🚀 生成文档...');
    const outputPath = path.join(projectDir, `${config.title}.docx`);
    
    const result = await generateWordDocument(config, outputPath, projectDir);
    
    console.log('✅ 文档生成成功!');
    console.log(`   标题: ${config.title}`);
    console.log(`   输出路径: ${result.outputPath}`);
    console.log(`   处理图片: ${result.imagesProcessed} 张`);
    
  } catch (error) {
    console.error('❌ 生成失败:', error.message);
  }
}

// 示例2: 动态创建配置并生成文档
async function exampleCreateDynamicProject() {
  try {
    const tempProjectDir = './temp-example-project';
    
    console.log('📁 创建临时项目目录...');
    await fs.ensureDir(tempProjectDir);
    await fs.ensureDir(path.join(tempProjectDir, 'screenshots'));

    // 创建配置文件
    const config = {
      title: '动态生成的示例文档',
      description: '这是通过代码动态创建的项目配置示例。',
      images: [
        {
          path: 'screenshots/demo1.png',
          title: '演示图片1',
          description: '这是第一张演示图片的说明。'
        },
        {
          path: 'screenshots/demo2.png', 
          title: '演示图片2',
          description: '这是第二张演示图片的说明。'
        }
      ]
    };

    const configPath = path.join(tempProjectDir, 'project.json');
    await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf8');
    
    console.log('⚠️  注意: 需要在以下位置添加图片文件:');
    console.log(`   - ${path.join(tempProjectDir, 'screenshots/demo1.png')}`);
    console.log(`   - ${path.join(tempProjectDir, 'screenshots/demo2.png')}`);
    console.log('');
    console.log('💡 提示: 你可以复制任意PNG图片到上述位置进行测试');
    
    // 注意: 实际生成需要图片文件存在
    // const result = await generateWordDocument(config, path.join(tempProjectDir, 'output.docx'), tempProjectDir);
    
    console.log('📁 临时项目已创建，配置文件路径:', configPath);
    
  } catch (error) {
    console.error('❌ 创建失败:', error.message);
  }
}

// 示例3: 批量处理多个项目
async function exampleBatchProcess() {
  try {
    console.log('🔍 扫描示例项目...');
    const projects = await findAllProjects('./examples', 2);
    
    console.log(`📊 找到 ${projects.length} 个项目:`);
    
    for (const project of projects) {
      console.log(`\n📂 处理项目: ${project.projectName}`);
      
      try {
        // 验证项目
        const validation = await validateProjectStructure(project.projectDir);
        if (!validation.valid) {
          console.warn(`   ⚠️  跳过 (配置无效): ${validation.errors[0]}`);
          continue;
        }

        // 加载配置
        const config = await loadProjectConfig(validation.configPath);
        console.log(`   📄 标题: ${config.title}`);
        console.log(`   📊 图片数量: ${config.images.length}`);
        
        // 注意: 由于示例项目可能没有实际图片文件，这里只是展示流程
        // 实际项目中可以取消下面的注释来生成文档
        /*
        const outputPath = path.join(project.projectDir, `${config.title}.docx`);
        const result = await generateWordDocument(config, outputPath, project.projectDir);
        console.log(`   ✅ 完成: ${result.outputPath}`);
        */
        console.log(`   ℹ️  配置有效，可以生成文档`);
        
      } catch (error) {
        console.error(`   ❌ 处理失败: ${error.message}`);
      }
    }
    
  } catch (error) {
    console.error('❌ 批量处理失败:', error.message);
  }
}

// 主函数
async function runExamples() {
  console.log('🎯 通用图片文档生成器 - 编程接口示例');
  console.log('='.repeat(50));
  
  console.log('\n📋 示例1: 基于现有项目生成文档');
  await exampleGenerateFromProject();
  
  console.log('\n📋 示例2: 动态创建项目配置');
  await exampleCreateDynamicProject();
  
  console.log('\n📋 示例3: 批量处理多个项目');
  await exampleBatchProcess();
}

// 运行示例
if (require.main === module) {
  runExamples().catch(console.error);
}

module.exports = { 
  exampleGenerateFromProject,
  exampleCreateDynamicProject,
  exampleBatchProcess,
  runExamples
};
