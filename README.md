# Nemotron-Cascade · 多领域强化学习

Darwin Agent Team 的论文研读分享。内容包括 AceReason、Nemotron-Cascade、Cascade 2 的实验与训练方法，以及对小爱语音助手多领域训练的建议。

## 演示与讲稿

| 文件 | 用途 |
| --- | --- |
| [幻灯片源码](source/index.html) | 31 页网页版，保留全部导航和交互 |
| [单文件 HTML](Nemotron-Cascade.html) | 下载后可离线演示 |
| [幻灯片 PDF](Nemotron-Cascade.pdf) | 阅读和打印 |
| [25 分钟讲稿](notes/Nemotron-Cascade-25min.html) | 逐页讲稿，另有 [Word](notes/Nemotron-Cascade-25min.docx) 和 [PDF](notes/Nemotron-Cascade-25min.pdf) |
| [交接文档](00-交接文档.html) | 内容索引与维护说明 |

演示时用左右方向键翻页，N 查看讲稿，F 切换全屏。更多快捷键见[源码说明](source/README.md)。

## 维护与发布

编辑 `source/index.html`、`source/slides.css`、`source/slides.js` 和 `source/media/` 中的文件。修改后运行 `python3 source/build_single.py` 生成 `Nemotron-Cascade.preview.html`，确认后用它替换单文件版。

GitHub Pages 从 `main` 分支的根目录发布。根目录的 `index.html` 会打开幻灯片，并保留 `#slide-2` 这样的页码链接。站点无需构建。
