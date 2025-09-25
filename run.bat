@echo off
echo 🚀 启动通用图片文档生成器
echo.

if not exist node_modules (
    echo 首次运行，正在安装依赖...
    call npm install
    echo.
)

echo 选择运行模式:
echo [1] 交互式模式 (推荐)
echo [2] 扫描当前目录项目
echo [3] 批量生成所有项目文档
echo [4] 创建示例项目
echo [5] 查看帮助
echo.

set /p choice="请输入选择 (1-5): "

if "%choice%"=="1" (
    echo 启动交互式模式...
    node src/index.js interactive
) else if "%choice%"=="2" (
    echo 扫描当前目录项目...
    node src/index.js scan
) else if "%choice%"=="3" (
    echo 批量生成所有项目文档...
    node src/index.js generate-all
) else if "%choice%"=="4" (
    echo 创建示例项目...
    node src/index.js create-example
) else if "%choice%"=="5" (
    node src/index.js --help
) else (
    echo 无效选择，启动交互式模式...
    node src/index.js interactive
)

echo.
pause
