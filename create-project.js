#!/usr/bin/env node

/**
 * 项目结构生成器
 * 用于快速创建新的文档生成项目
 */

const path = require('path');
const fs = require('fs-extra');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function createProject() {
  try {
    console.log('🚀 创建新的文档生成项目');
    console.log('='.repeat(40));

    // 获取项目信息
    const projectName = await ask('项目名称: ') || '新项目';
    const projectDir = await ask('项目目录 (按回车使用项目名称): ') || projectName.replace(/[<>:"/\\|?*]/g, '_');
    const description = await ask('项目描述 (可选): ') || '';

    const fullProjectPath = path.resolve(projectDir);

    console.log(`\n📁 创建项目目录: ${fullProjectPath}`);

    // 检查目录是否已存在
    if (await fs.pathExists(fullProjectPath)) {
      const overwrite = await ask('目录已存在，是否覆盖? (y/N): ');
      if (overwrite.toLowerCase() !== 'y') {
        console.log('❌ 操作已取消');
        process.exit(0);
      }
      await fs.remove(fullProjectPath);
    }

    // 创建项目结构
    await fs.ensureDir(fullProjectPath);
    await fs.ensureDir(path.join(fullProjectPath, 'images'));

    // 创建配置文件
    const config = {
      title: projectName,
      description: description || `${projectName}的功能界面文档`,
      images: [
        {
          path: 'images/demo.png',
          title: '演示图片',
          description: '请替换为实际的图片文件和描述'
        }
      ]
    };

    await fs.writeFile(
      path.join(fullProjectPath, 'config.json'),
      JSON.stringify(config, null, 2),
      'utf8'
    );

    // 创建专属管理脚本
    const manageScriptContent = `#!/usr/bin/env node

/**
 * ${projectName} 专属文档生成脚本
 */

const path = require('path');
const fs = require('fs-extra');
const { spawn } = require('child_process');

// 项目配置
const PROJECT_NAME = '${projectName}';
const CONFIG_FILE = 'config.json';

// 通用文档生成工具的根目录
const PROJECT_ROOT = path.resolve(__dirname, '${path.relative(fullProjectPath, __dirname)}');
const CURRENT_DIR = __dirname;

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
        reject(new Error(\`文档生成失败，退出码: \${code}\`));
      }
    });

    child.on('error', (error) => {
      reject(error);
    });
  });
}

async function generateDocument() {
  try {
    console.log(\`🚀 \${PROJECT_NAME} 文档生成器\`);
    console.log('='.repeat(50));

    // 检查配置文件
    const configPath = path.join(CURRENT_DIR, CONFIG_FILE);
    if (!await fs.pathExists(configPath)) {
      console.error(\`❌ 未找到 \${CONFIG_FILE} 配置文件\`);
      return;
    }

    const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
    console.log(\`📄 项目: \${config.title}\`);
    console.log(\`📊 图片数量: \${config.images.length}\`);

    // 检查图片文件
    console.log('🔍 检查图片文件...');
    let missingCount = 0;
    for (const img of config.images) {
      const imgPath = path.join(CURRENT_DIR, img.path);
      if (!await fs.pathExists(imgPath)) {
        if (missingCount === 0) {
          console.warn('⚠️  发现缺失的图片文件:');
        }
        console.warn(\`   - \${img.path}\`);
        missingCount++;
      }
    }

    if (missingCount > 0) {
      console.log(\`\\n⚠️  有 \${missingCount} 个图片文件缺失，但仍会继续生成文档\`);
    } else {
      console.log('✅ 所有图片文件完整');
    }

    // 生成文档
    console.log('\\n🔄 正在生成Word文档...');
    
    const args = ['generate', '-p', CURRENT_DIR];
    await runUniversalGenerator(args);

    console.log('\\n✅ 文档生成完成!');
    
    // 显示生成的文件位置
    const outputFile = \`\${config.title.replace(/[<>:"/\\\\|?*]/g, '_')}.docx\`;
    const outputPath = path.join(CURRENT_DIR, outputFile);
    console.log(\`📁 文档位置: \${outputPath}\`);
    console.log(\`📋 文档包含: \${config.images.length} 个功能界面\`);

  } catch (error) {
    console.error('\\n❌ 文档生成失败:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  generateDocument();
}

module.exports = { generateDocument };
`;

    await fs.writeFile(
      path.join(fullProjectPath, 'manage.js'),
      manageScriptContent,
      'utf8'
    );

    // 创建 README
    const readmeContent = `# ${projectName}

${description || '项目文档生成配置'}

## 项目结构

\`\`\`
${path.basename(fullProjectPath)}/
├── config.json        # 项目配置文件
├── manage.js           # 专属文档生成脚本
├── images/             # 图片文件夹
└── README.md           # 项目说明
\`\`\`

## 使用方法

1. 将图片文件放入 \`images/\` 文件夹
2. 编辑 \`config.json\` 配置文件，修改图片路径和描述
3. 运行生成脚本：

\`\`\`bash
node manage.js
\`\`\`

## 配置文件说明

\`config.json\` 文件包含：

- \`title\`: 文档标题
- \`description\`: 项目描述
- \`images\`: 图片配置数组，每个元素包含：
  - \`path\`: 图片文件相对路径
  - \`title\`: 图片标题
  - \`description\`: 图片描述
`;

    await fs.writeFile(
      path.join(fullProjectPath, 'README.md'),
      readmeContent,
      'utf8'
    );

    // 完成提示
    console.log('\n✅ 项目创建完成！');
    console.log('📁 项目位置:', fullProjectPath);
    console.log('\n📋 下一步操作:');
    console.log(`   1. cd "${path.relative(process.cwd(), fullProjectPath)}"`);
    console.log('   2. 将图片文件放入 images/ 文件夹');
    console.log('   3. 编辑 config.json 配置文件');
    console.log('   4. 运行: node manage.js');

    rl.close();

  } catch (error) {
    console.error('❌ 创建项目失败:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  createProject();
}

module.exports = { createProject };
