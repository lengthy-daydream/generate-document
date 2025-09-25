# 通用图片文档生成器

一个基于 Node.js 的通用工具，可以根据项目配置文件自动生成包含图片和描述的专业 Word 文档。

## ✨ 核心特性

- 🎯 **配置驱动** - 通过 JSON 配置文件定义文档内容和结构
- 🖼️ **图片内嵌** - 图片转换为 base64 内嵌到文档，确保文档独立性
- 🎨 **专业格式** - 生成标准的 Word 文档格式
- 📝 **灵活描述** - 支持项目描述和单独图片描述
- 🔧 **简单易用** - 专为单个项目快速生成文档设计

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 生成文档

```bash
# 为当前目录项目生成文档
node src/index.js generate

# 为指定项目生成文档
node src/index.js generate -p 项目目录路径
```

## 📁 项目结构

### 工具目录结构
```
universal-image-doc-generator/
├── package.json              # 项目配置
├── README.md                 # 使用说明
├── manage-template.js        # 项目管理脚本模板
└── src/                      # 源代码
    ├── index.js             # 主程序和CLI
    ├── generator.js         # 文档生成器
    └── utils.js             # 工具函数
```

### 项目结构
```
你的项目/
├── config.json             # 项目配置文件（必需）
├── images/                 # 图片文件夹
│   ├── screenshot1.png
│   └── screenshot2.png
├── manage.js               # 项目专属管理脚本（可选）
└── 生成的文档.docx         # 生成的Word文档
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

### 基本命令

```bash
# 为当前目录项目生成文档
node src/index.js generate

# 为指定项目生成文档
node src/index.js generate -p 项目目录路径
```

### 项目专属管理脚本

参考 `weijian/tuliao/manage.js` 或使用提供的 `manage-template.js` 模板，每个项目都可以创建自己的管理脚本：

1. 复制 `manage-template.js` 到你的项目目录，重命名为 `manage.js`
2. 修改脚本中的配置：
   - `PROJECT_NAME`: 你的项目名称
   - `CONFIG_FILE`: 配置文件名
   - `PROJECT_ROOT`: 通用工具的路径
3. 运行 `node manage.js` 即可生成文档

这样每个项目都有独属于自己的生成脚本，无需记忆复杂的命令行参数。

## 🎯 使用场景

- **📱 应用界面文档** - 移动应用或网页应用的界面展示
- **🎨 设计原型展示** - UI/UX 设计作品集和原型演示
- **📦 产品说明文档** - 产品功能介绍和使用说明
- **🏢 项目演示文档** - 项目成果展示和客户汇报
- **📖 培训教材制作** - 图文并茂的培训和教学材料
- **🔧 操作手册生成** - 软件或设备的操作指南

## 🔍 支持的图片格式

- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- BMP (.bmp)
- WebP (.webp)
- TIFF (.tiff, .tif)

## 📄 许可证

MIT License

---

**快速开始示例**：
```bash
# 1. 安装依赖
npm install

# 2. 创建项目目录和配置文件
mkdir my-project
cd my-project
# 创建 config.json 和添加图片文件

# 3. 生成文档
node ../src/index.js generate
```