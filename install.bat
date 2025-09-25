@echo off
echo 正在安装通用图片文档生成器...
echo.

echo 检查 Node.js 版本...
node --version
if %errorlevel% neq 0 (
    echo 错误: 请先安装 Node.js (版本 14.0.0 或更高)
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo 安装依赖包...
npm install

if %errorlevel% equ 0 (
    echo.
    echo ✅ 安装完成！
    echo.
    echo 使用方法:
    echo   npm start                    # 交互式模式
    echo   npm start generate -f 文件夹  # 命令行模式
    echo.
    echo 查看完整使用说明: README.md
    echo.
) else (
    echo.
    echo ❌ 安装失败，请检查网络连接或权限设置
    echo.
)

pause
