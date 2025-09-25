@echo off
echo 🎯 涂料机器人权限分配文档生成器
echo =======================================
echo.

if not exist "..\..\node_modules" (
    echo 正在安装依赖包...
    cd ..\..
    call npm install
    cd weijian\tuliao
    echo.
)

echo 开始生成Word文档...
node manage.js

echo.
echo 按任意键退出...
pause >nul