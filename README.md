# genome_related-pipeline

## 如何打开终端并进入项目目录
1. 找到电脑自带的“终端”/Terminal：
   - **Windows**：按 `Win + R` 输入 `cmd` 或者安装的 Git Bash（开始菜单中搜索“Git Bash”）。
   - **macOS**：在 Launchpad 或 Spotlight 搜索“终端”。
   - **Linux**：常见快捷键是 `Ctrl + Alt + T`，或在应用列表里搜索“Terminal”。
2. 打开终端后，输入下面的命令切换到项目目录（复制整行粘贴回车即可）：
   ```bash
   cd /workspace/genome_related-pipeline
   ```
3. 确认已经在项目根目录：
   ```bash
   pwd
   ```
   如果返回 `/workspace/genome_related-pipeline`，说明已经进入成功。
4. 在根目录启动本地预览（示例）：
   ```bash
   python -m http.server 8000
   ```
   或者直接运行项目内的脚本：
   ```bash
   ./serve.sh
   ```
   终端显示 `Serving HTTP on ... port 8000` 后，保持窗口不要关闭，浏览器打开 `http://localhost:8000/` 就能体验小游戏；按 `Ctrl + C` 可以停止服务。

> 小提示：输入命令时注意空格和大小写，按回车执行；出错可以直接重新输入命令。
