# 网页应用界面演示

这是一个展示网页应用界面的示例项目，用于演示通用图片文档生成器的使用方法。

## 项目结构

```
web-app-demo/
├── project.json           # 项目配置文件
├── screenshots/           # 截图文件夹
│   ├── login-page.png
│   ├── dashboard.png
│   ├── user-profile.png
│   └── settings.png
└── README.md             # 项目说明
```

## 使用方法

1. 确保 screenshots/ 文件夹中有对应的图片文件
2. 在当前目录下运行生成命令：
   ```bash
   universal-doc-gen generate -p .
   ```

3. 生成的Word文档将保存为 `网页应用界面演示.docx`

## 配置说明

`project.json` 配置了4个主要页面的截图：
- 登录页面
- 主仪表板
- 用户资料页
- 系统设置

每个图片都有标题和详细描述，生成的文档会包含这些信息。
