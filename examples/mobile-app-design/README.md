# 移动应用设计原型

这是一个移动应用UI设计的示例项目，展示如何使用配置文件来组织设计原型文档。

## 项目结构

```
mobile-app-design/
├── config.json              # 项目配置文件
├── designs/                  # 设计文件夹
│   ├── welcome-screen.png
│   ├── onboarding-1.png
│   ├── onboarding-2.png
│   ├── signup-form.png
│   ├── main-feed.png
│   └── profile-page.png
└── README.md                # 项目说明
```

## 设计概述

这个项目包含了一款社交应用的6个核心界面设计：

1. **欢迎页面** - 品牌展示和首次印象
2. **引导页面** - 用户教育和功能介绍
3. **用户注册** - 新用户注册流程
4. **主信息流** - 核心内容浏览界面
5. **个人主页** - 用户个人空间

## 生成文档

运行以下命令生成设计文档：

```bash
universal-doc-gen generate -p .
```

生成的文档会详细展示每个设计页面，包含设计说明和用户体验考量。
