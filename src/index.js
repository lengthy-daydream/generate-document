#!/usr/bin/env node

const { Command } = require('commander');
const path = require('path');
const fs = require('fs-extra');
const { generateWordDocument, loadProjectConfig } = require('./generator');
const { validateProjectStructure } = require('./utils');

const program = new Command();

program
  .name('universal-doc-gen')
  .description('通用图片文档生成工具')
  .version('1.0.0');

// 为项目生成文档
program
  .command('generate')
  .alias('g')
  .description('为项目生成Word文档')
  .option('-p, --project <path>', '项目目录路径', process.cwd())
  .action(async (options) => {
    try {
      const projectDir = path.resolve(options.project);

      // 验证项目结构
      console.log('📋 验证项目配置...');
      const validation = await validateProjectStructure(projectDir);
      
      if (!validation.valid) {
        console.error('❌ 项目配置验证失败:');
        validation.errors.forEach(error => console.error(`   - ${error}`));
        process.exit(1);
      }

      if (validation.warnings.length > 0) {
        console.warn('⚠️  项目配置警告:');
        validation.warnings.forEach(warning => console.warn(`   - ${warning}`));
        console.log('');
      }

      // 加载项目配置
      console.log('📖 加载项目配置...');
      const config = await loadProjectConfig(validation.configPath);
      
      // 确定输出路径
      const sanitizedTitle = config.title.replace(/[<>:"/\\|?*]/g, '_');
      const outputPath = path.join(projectDir, `${sanitizedTitle}.docx`);

      // 生成文档
      console.log('🚀 开始生成Word文档...');
      console.log(`   📄 标题: ${config.title}`);
      console.log(`   📊 图片数量: ${config.images.length}`);
      console.log(`   📁 输出: ${outputPath}`);
      console.log('');

      const result = await generateWordDocument(config, outputPath, projectDir);

      console.log(`✅ 文档生成成功!`);
      console.log(`   📁 保存位置: ${result.outputPath}`);
      console.log(`   📊 处理图片: ${result.imagesProcessed} 张`);

    } catch (error) {
      console.error('❌ 生成文档失败:', error.message);
      process.exit(1);
    }
  });

// 默认执行生成命令
if (!process.argv.slice(2).length) {
  program.parse(['', '', 'generate']);
} else {
  program.parse();
}