# 通用图片文档生成器

一个基于 Node.js 的通用工具，可以根据项目配置文件自动生成包含图片和描述的专业 Word 文档。支持多项目管理和配置驱动的文档生成。

## ✨ 核心特性

- 🎯 **配置驱动** - 通过 JSON 配置文件定义文档内容和结构
- 📁 **多项目支持** - 同时管理多个独立的文档项目
- 🖼️ **图片内嵌** - 图片转换为 base64 内嵌到文档，确保文档独立性
- 📊 **批量处理** - 一键为所有项目生成文档
- 🎨 **专业格式** - 生成标准的 Word 文档格式
- 📝 **灵活描述** - 支持项目描述和单独图片描述
- 🔍 **项目扫描** - 自动发现和验证项目配置

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

或者在 Windows 上直接双击 `install.bat`

### 创建示例项目

```bash
# 创建一个示例项目
node src/index.js create-example -n "我的第一个项目"

# 或使用交互式模式
node src/index.js interactive
```

### 生成文档

```bash
# 为单个项目生成文档
node src/index.js generate -p ./我的第一个项目

# 批量生成所有项目的文档
node src/index.js generate-all

# 扫描查看所有项目
node src/index.js scan
```

## 📁 项目结构

### 工具目录结构
```
universal-image-doc-generator/
├── package.json              # 项目配置
├── README.md                 # 使用说明
├── src/                      # 源代码
│   ├── index.js             # 主程序和CLI
│   ├── generator.js         # 文档生成器
│   └── utils.js             # 工具函数
├── examples/                 # 示例项目
│   ├── web-app-demo/        # 网页应用示例
│   ├── mobile-app-design/   # 移动应用设计示例
│   └── product-showcase/    # 产品展示示例
├── install.bat              # Windows安装脚本
└── run.bat                  # Windows快速启动脚本
```

### 单个项目结构
```
你的项目/
├── project.json             # 项目配置文件（必需）
├── images/                  # 图片文件夹
│   ├── screenshot1.png
│   └── screenshot2.png
├── README.md               # 项目说明（可选）
└── 生成的文档.docx          # 生成的Word文档
```

## ⚙️ 配置文件格式

每个项目需要包含一个配置文件（支持以下文件名）：
- `project.json`
- `config.json` 
- `document.json`

### 配置示例

```json
{
  "title": "我的项目文档",
  "description": "这是一个示例项目，展示主要功能界面。",
  "images": [
    {
      "path": "images/main-interface.png",
      "title": "主界面",
      "description": "应用程序的主界面，显示核心功能模块。"
    },
    {
      "path": "images/settings-page.png",
      "title": "设置页面",
      "description": "用户可以在这里调整应用程序的各项设置。"
    }
  ]
}
```

### 配置字段说明

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `title` | String | ✅ | 文档标题 |
| `description` | String | ❌ | 项目描述，会显示在文档标题下方 |
| `images` | Array | ✅ | 图片配置数组 |
| `images[].path` | String | ✅ | 图片文件相对路径 |
| `images[].title` | String | ❌ | 图片标题，默认使用文件名 |
| `images[].description` | String | ❌ | 图片描述 |

## 🔧 命令行用法

### 主要命令

```bash
# 扫描项目
node src/index.js scan [--dir <directory>] [--depth <number>]

# 生成单个项目文档
node src/index.js generate [-p <project-path>] [-o <output-path>]

# 批量生成所有项目文档
node src/index.js generate-all [--dir <directory>] [--depth <number>]

# 创建示例项目
node src/index.js create-example [-n <project-name>] [--dir <directory>]

# 交互式模式
node src/index.js interactive
```

### 参数说明

| 参数 | 说明 | 默认值 |
|------|------|---------|
| `-p, --project <path>` | 项目目录路径 | 自动扫描 |
| `-o, --output <path>` | 输出文件路径 | 项目目录下 |
| `--dir <path>` | 扫描目录 | 当前目录 |
| `-d, --depth <number>` | 扫描深度 | 2 |
| `-n, --name <name>` | 项目名称 | "示例项目" |

## 📚 示例项目

项目包含了三个完整的示例，位于 `examples/` 目录：

1. **网页应用界面演示** - 展示网页应用的用户界面流程
2. **移动应用设计原型** - UI设计原型的展示文档
3. **智能家居产品展示** - 产品营销和展示文档

查看示例：
```bash
node src/index.js scan --dir examples/
node src/index.js generate-all --dir examples/
```

## 🎯 使用场景

- **📱 应用界面文档** - 移动应用或网页应用的界面展示
- **🎨 设计原型展示** - UI/UX 设计作品集和原型演示
- **📦 产品说明文档** - 产品功能介绍和使用说明
- **🏢 项目演示文档** - 项目成果展示和客户汇报
- **📖 培训教材制作** - 图文并茂的培训和教学材料
- **🔧 操作手册生成** - 软件或设备的操作指南

## 💡 高级功能

### 批量处理工作流

```bash
# 1. 扫描所有项目，查看状态
node src/index.js scan

# 2. 验证项目配置
node src/index.js generate -p <project-path> --dry-run

# 3. 批量生成所有文档
node src/index.js generate-all
```

### 项目组织建议

```
我的文档项目/
├── 产品展示/
│   ├── project.json
│   └── images/
├── 界面设计/
│   ├── config.json
│   └── screenshots/
└── 操作手册/
    ├── document.json
    └── photos/
```

### Windows 用户快捷方式

```batch
# 双击运行安装
install.bat

# 双击启动交互模式
run.bat
```

## 🔍 故障排除

### 常见问题

**Q: 项目扫描时找不到配置文件？**
A: 确保项目目录包含 `project.json`、`config.json` 或 `document.json` 文件。

**Q: 图片文件找不到？**
A: 检查配置文件中的图片路径是否正确，路径应该相对于项目目录。

**Q: 生成的文档图片显示异常？**
A: 确保图片文件格式被支持（JPG, PNG, GIF, BMP, WebP, TIFF）。

**Q: 如何自定义文档样式？**
A: 可以在 `src/generator.js` 中修改文档生成的样式设置。

### 支持的图片格式

- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- BMP (.bmp)
- WebP (.webp)
- TIFF (.tiff, .tif)

## 🛠 开发

### 项目结构
- `src/index.js` - CLI接口和主要命令逻辑
- `src/generator.js` - Word文档生成核心逻辑
- `src/utils.js` - 项目扫描和验证工具函数

### 扩展功能
如需自定义功能，可以：
1. 修改配置文件格式（在 `generator.js` 中）
2. 添加新的文档样式（在 `generator.js` 中）
3. 支持更多图片格式（在 `utils.js` 中）

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**快速开始示例**：
```bash
# 1. 安装依赖
npm install

# 2. 创建示例项目
node src/index.js create-example -n "测试项目"

# 3. 进入项目目录添加图片并编辑配置

# 4. 生成文档
node src/index.js generate -p ./测试项目
```