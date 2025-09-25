#!/usr/bin/env node

const { Command } = require('commander');
const inquirer = require('inquirer');
const path = require('path');
const fs = require('fs-extra');
const { generateWordDocument, loadProjectConfig, createExampleConfig } = require('./generator');
const { findAllProjects, findProjectConfig, validateProjectStructure } = require('./utils');

const program = new Command();

program
  .name('universal-doc-gen')
  .description('通用图片文档生成工具，支持多项目配置驱动的文档生成')
  .version('1.0.0');

// 扫描项目命令
program
  .command('scan')
  .alias('s')
  .description('扫描当前目录下的所有项目')
  .option('-d, --depth <number>', '扫描深度', '2')
  .option('--dir <path>', '扫描目录', process.cwd())
  .action(async (options) => {
    try {
      const scanDir = path.resolve(options.dir);
      const depth = parseInt(options.depth);
      
      console.log(`🔍 正在扫描目录: ${scanDir}`);
      console.log(`📊 扫描深度: ${depth} 层`);
      console.log('');

      const projects = await findAllProjects(scanDir, depth);
      
      if (projects.length === 0) {
        console.log('❌ 没有找到任何项目配置文件');
        console.log('💡 提示: 项目应该包含以下配置文件之一:');
        console.log('   - project.json');
        console.log('   - config.json');
        console.log('   - document.json');
        console.log('');
        console.log('💡 使用 "create-example" 命令创建示例项目');
        return;
      }

      console.log(`✅ 找到 ${projects.length} 个项目:`);
      console.log('');

      for (let i = 0; i < projects.length; i++) {
        const project = projects[i];
        console.log(`${i + 1}. ${project.projectName}`);
        console.log(`   📂 路径: ${project.projectDir}`);
        console.log(`   📄 配置: ${path.basename(project.configPath)}`);
        
        // 验证项目结构
        const validation = await validateProjectStructure(project.projectDir);
        if (validation.valid) {
          console.log(`   ✅ 配置有效 (${validation.imageCount} 张图片)`);
        } else {
          console.log(`   ❌ 配置错误: ${validation.errors[0]}`);
        }
        if (validation.warnings.length > 0) {
          console.log(`   ⚠️  警告: ${validation.warnings.length} 个问题`);
        }
        console.log('');
      }

    } catch (error) {
      console.error('❌ 扫描失败:', error.message);
      process.exit(1);
    }
  });

// 为单个项目生成文档
program
  .command('generate')
  .alias('g')
  .description('为单个项目生成Word文档')
  .option('-p, --project <path>', '项目目录路径')
  .option('-o, --output <path>', '输出文件名 (可选，默认在项目目录下)')
  .action(async (options) => {
    try {
      let projectDir = options.project;

      // 如果没有指定项目，扫描当前目录
      if (!projectDir) {
        const projects = await findAllProjects(process.cwd(), 2);
        
        if (projects.length === 0) {
          console.log('❌ 当前目录下没有找到任何项目');
          console.log('💡 使用 --project 参数指定项目目录，或使用 "create-example" 创建示例项目');
          return;
        }

        if (projects.length === 1) {
          projectDir = projects[0].projectDir;
          console.log(`📂 自动选择项目: ${projects[0].projectName}`);
        } else {
          // 让用户选择项目
          const choices = projects.map((p, index) => ({
            name: `${p.projectName} (${p.projectDir})`,
            value: p.projectDir
          }));

          const { selectedProject } = await inquirer.prompt([
            {
              type: 'list',
              name: 'selectedProject',
              message: '请选择要生成文档的项目:',
              choices: choices
            }
          ]);
          
          projectDir = selectedProject;
        }
      }

      projectDir = path.resolve(projectDir);

      // 验证项目结构
      console.log('📋 验证项目配置...');
      const validation = await validateProjectStructure(projectDir);
      
      if (!validation.valid) {
        console.error('❌ 项目配置验证失败:');
        validation.errors.forEach(error => console.error(`   - ${error}`));
        return;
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
      let outputPath = options.output;
      if (!outputPath) {
        const sanitizedTitle = config.title.replace(/[<>:"/\\|?*]/g, '_');
        outputPath = path.join(projectDir, `${sanitizedTitle}.docx`);
      } else if (!path.isAbsolute(outputPath)) {
        outputPath = path.resolve(projectDir, outputPath);
      }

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

// 批量生成所有项目的文档
program
  .command('generate-all')
  .alias('ga')
  .description('为所有项目批量生成Word文档')
  .option('--dir <path>', '扫描目录', process.cwd())
  .option('-d, --depth <number>', '扫描深度', '2')
  .action(async (options) => {
    try {
      const scanDir = path.resolve(options.dir);
      const depth = parseInt(options.depth);
      
      console.log('🔍 扫描项目...');
      const projects = await findAllProjects(scanDir, depth);
      
      if (projects.length === 0) {
        console.log('❌ 没有找到任何项目');
        return;
      }

      console.log(`📊 找到 ${projects.length} 个项目`);
      console.log('');

      let successCount = 0;
      let failCount = 0;

      for (const project of projects) {
        console.log(`📂 处理项目: ${project.projectName}`);
        
        try {
          // 验证项目
          const validation = await validateProjectStructure(project.projectDir);
          if (!validation.valid) {
            console.warn(`   ⚠️  跳过 (配置无效): ${validation.errors[0]}`);
            failCount++;
            continue;
          }

          // 加载配置
          const config = await loadProjectConfig(validation.configPath);
          
          // 生成文档
          const sanitizedTitle = config.title.replace(/[<>:"/\\|?*]/g, '_');
          const outputPath = path.join(project.projectDir, `${sanitizedTitle}.docx`);
          
          await generateWordDocument(config, outputPath, project.projectDir);
          
          console.log(`   ✅ 完成 (${config.images.length} 张图片)`);
          successCount++;

        } catch (error) {
          console.error(`   ❌ 失败: ${error.message}`);
          failCount++;
        }
      }

      console.log('');
      console.log(`📊 批量处理完成:`);
      console.log(`   ✅ 成功: ${successCount} 个项目`);
      console.log(`   ❌ 失败: ${failCount} 个项目`);

    } catch (error) {
      console.error('❌ 批量生成失败:', error.message);
      process.exit(1);
    }
  });

// 创建示例项目
program
  .command('create-example')
  .alias('ce')
  .description('创建示例项目')
  .option('-n, --name <name>', '项目名称', '示例项目')
  .option('--dir <path>', '创建目录', process.cwd())
  .action(async (options) => {
    try {
      const projectName = options.name;
      const baseDir = path.resolve(options.dir);
      const projectDir = path.join(baseDir, projectName.replace(/[<>:"/\\|?*]/g, '_'));

      console.log(`📁 创建示例项目: ${projectName}`);
      console.log(`📂 目录: ${projectDir}`);

      // 创建项目目录
      await fs.ensureDir(projectDir);
      
      // 创建图片目录
      const imagesDir = path.join(projectDir, 'images');
      await fs.ensureDir(imagesDir);

      // 创建示例配置文件
      const configPath = path.join(projectDir, 'project.json');
      await createExampleConfig(configPath, projectName);

      // 创建README文件
      const readmePath = path.join(projectDir, 'README.md');
      const readmeContent = `# ${projectName}

这是一个使用通用图片文档生成器的示例项目。

## 项目结构

\`\`\`
${projectName}/
├── project.json    # 项目配置文件
├── images/         # 图片文件夹
└── README.md       # 说明文档
\`\`\`

## 使用方法

1. 将你的图片文件放在 \`images/\` 文件夹中
2. 编辑 \`project.json\` 配置文件，添加图片路径和描述
3. 运行生成命令:
   \`\`\`bash
   universal-doc-gen generate -p .
   \`\`\`

## 配置文件说明

\`project.json\` 文件包含以下字段：

- \`title\`: 文档标题
- \`description\`: 项目描述 (可选)
- \`images\`: 图片配置数组，每个元素包含：
  - \`path\`: 图片文件相对路径
  - \`title\`: 图片标题 (可选)
  - \`description\`: 图片描述 (可选)
`;

      await fs.writeFile(readmePath, readmeContent, 'utf8');

      console.log('✅ 示例项目创建成功!');
      console.log('');
      console.log('📋 下一步操作:');
      console.log(`   1. cd "${path.relative(process.cwd(), projectDir)}"`);
      console.log('   2. 将图片文件放入 images/ 文件夹');
      console.log('   3. 编辑 project.json 配置文件');
      console.log('   4. 运行: universal-doc-gen generate -p .');

    } catch (error) {
      console.error('❌ 创建示例项目失败:', error.message);
      process.exit(1);
    }
  });

// 交互模式
program
  .command('interactive')
  .alias('i')
  .description('交互式模式')
  .action(async () => {
    try {
      console.log('🎯 欢迎使用通用图片文档生成器!');
      console.log('');

      const { action } = await inquirer.prompt([
        {
          type: 'list',
          name: 'action',
          message: '请选择要执行的操作:',
          choices: [
            { name: '🔍 扫描项目', value: 'scan' },
            { name: '📄 生成单个项目文档', value: 'generate' },
            { name: '📚 批量生成所有项目文档', value: 'generate-all' },
            { name: '📁 创建示例项目', value: 'create-example' },
            { name: '❌ 退出', value: 'exit' }
          ]
        }
      ]);

      switch (action) {
        case 'scan':
          await program.commands.find(cmd => cmd.name() === 'scan').action({
            depth: '2',
            dir: process.cwd()
          });
          break;

        case 'generate':
          await program.commands.find(cmd => cmd.name() === 'generate').action({});
          break;

        case 'generate-all':
          const { confirm } = await inquirer.prompt([
            {
              type: 'confirm',
              name: 'confirm',
              message: '确定要为所有项目批量生成文档吗?',
              default: false
            }
          ]);
          
          if (confirm) {
            await program.commands.find(cmd => cmd.name() === 'generate-all').action({
              dir: process.cwd(),
              depth: '2'
            });
          }
          break;

        case 'create-example':
          const { projectName } = await inquirer.prompt([
            {
              type: 'input',
              name: 'projectName',
              message: '请输入项目名称:',
              default: '示例项目'
            }
          ]);
          
          await program.commands.find(cmd => cmd.name() === 'create-example').action({
            name: projectName,
            dir: process.cwd()
          });
          break;

        case 'exit':
          console.log('👋 再见!');
          break;
      }

    } catch (error) {
      console.error('❌ 交互模式出错:', error.message);
    }
  });

// 默认显示帮助
if (!process.argv.slice(2).length) {
  program.outputHelp();
}

program.parse();