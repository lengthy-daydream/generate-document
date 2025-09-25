# 智能家居产品展示

这是一个产品展示文档的示例项目，演示如何为产品营销和展示创建专业的图片文档。

## 项目特色

- 使用 `document.json` 作为配置文件名（展示配置文件名的灵活性）
- 包含产品外观、功能演示、应用场景等多个维度
- 适合产品经理、市场营销团队使用

## 项目结构

```
product-showcase/
├── document.json            # 产品配置文件
├── photos/                  # 产品图片文件夹
│   ├── product-overview.jpg
│   ├── smart-speaker-detail.jpg
│   ├── smart-lighting-scene.jpg
│   ├── mobile-app-control.jpg
│   ├── voice-interaction.jpg
│   └── energy-monitoring.jpg
└── README.md               # 项目说明
```

## 产品亮点

1. **产品全家福** - 整体产品线展示
2. **细节展示** - 重点产品的设计亮点
3. **应用场景** - 实际使用环境演示
4. **交互体验** - 用户操作界面展示
5. **智能功能** - 核心卖点功能演示

## 使用场景

- 产品发布会演示文档
- 销售团队培训材料
- 客户展示和介绍文档
- 产品说明书制作

## 生成命令

```bash
universal-doc-gen generate -p .
```

将生成 `智能家居产品展示.docx` 文档。
