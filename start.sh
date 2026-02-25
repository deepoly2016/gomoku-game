#!/bin/bash

# 五子棋游戏启动脚本
echo "========================================"
echo "    🎮 五子棋游戏启动器 🎮"
echo "========================================"
echo ""
echo "选择启动方式："
echo "1. 使用 Python 简单HTTP服务器 (端口 8000)"
echo "2. 使用 Node.js http-server (需要安装)"
echo "3. 直接打开浏览器"
echo "4. 使用 VSCode Live Server (推荐)"
echo ""
echo "请输入选项 [1-4]: "

read choice

case $choice in
    1)
        echo "启动 Python HTTP 服务器..."
        python3 -m http.server 8000 &
        echo "服务器已启动: http://localhost:8000"
        echo "按 Ctrl+C 停止服务器"
        ;;
    2)
        echo "检查 Node.js http-server..."
        if command -v http-server &> /dev/null; then
            echo "启动 http-server..."
            http-server -p 8080
        else
            echo "未安装 http-server，请先运行: npm install -g http-server"
            exit 1
        fi
        ;;
    3)
        echo "在浏览器中打开游戏..."
        if [[ "$OSTYPE" == "darwin"* ]]; then
            open index.html
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            xdg-open index.html
        elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
            start index.html
        else
            echo "无法自动打开浏览器，请手动打开 index.html"
        fi
        ;;
    4)
        echo "请使用 VSCode 打开此文件夹，然后："
        echo "1. 安装 'Live Server' 扩展"
        echo "2. 右键点击 index.html"
        echo "3. 选择 'Open with Live Server'"
        echo ""
        echo "或者按 F1 输入 'Live Server: Open with Live Server'"
        ;;
    *)
        echo "无效选项"
        exit 1
        ;;
esac