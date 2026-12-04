# 路线图

V0.1：浏览器动画原型、时间轴、场景、地图、人物、角度演示。

V0.2：核实 HyperFrames composition 协议，集成渲染，ElevenLabs 配音和旁白对齐，输出 MP4。

V0.3：组件与主题抽取、分段渲染、自动审核。

每集保留资源.md、疑问.md、改稿.html、定稿.md、旁白.mp3、旁白对齐.json、成片.mp4，音视频产物不进入 Git。

本地预览：仓库根目录执行 python3 -m http.server 8000，打开 http://localhost:8000/projects/math-angle/ 。测试：node --test tests/*.test.mjs。
