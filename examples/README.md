# 提示词画廊 · Prompt gallery

[English guide](../README.md) · [中文指南](../docs/lang/README_ZH.md)

在 **图像 → 灵感** 中点开下方任意一张图，选 **用这个提示词**，再把光线、地点或时间改成你想要的样子。

Open a picture in **Images → Inspiration**, select **Use prompt** and change one detail. Try the same forest at sunrise and at dusk.

## 灵感图 · Inspiration

下面是 `media-tools` 调用硅基流动 Kolors 生成的样例。服务是否可用、如何计费，以服务商为准。

These examples were generated with `media-tools` and SiliconFlow Kolors. Availability and pricing depend on the provider.

| 预览 · Preview | 提示词 · Prompt |
|---|---|
| <img src="generated/cat-astronaut.jpg" alt="太空猫 · cat astronaut" width="165"> | 一只戴着宇航员头盔的橘猫，星空背景，卡通风格，高清<br>a cat in a space helmet, starry sky, cartoon style |
| <img src="generated/cyberpunk.jpg" alt="霓虹街道 · cyberpunk" width="165"> | 赛博朋克城市夜景，霓虹灯，雨夜反光，电影感，高清<br>cyberpunk city night, neon, rain reflections |
| <img src="generated/ink-landscape.jpg" alt="水墨山水 · ink landscape" width="165"> | 水墨风格中国山水画，孤舟蓑笠翁，留白意境，高清<br>Chinese ink landscape, lone boat, empty-space aesthetic |
| <img src="generated/laptop-poster.jpg" alt="笔记本电脑 · laptop poster" width="165"> | 极简产品海报，白色笔记本电脑，柔和阴影，浅色背景，高清<br>minimal product poster, white laptop |
| <img src="generated/fox-forest.jpg" alt="秋林狐狸 · fox forest" width="165"> | 水彩绘本风格，一只狐狸坐在秋天的森林里，柔和的暖光<br>a watercolor fox sitting in an autumn forest, soft warm light, storybook illustration style |
| <img src="generated/cozy-room.jpg" alt="夜晚房间 · cozy room" width="165"> | 等距视角的温馨夜间小屋，台灯亮着，猫睡在书桌上，柔和的粉彩插画<br>isometric cozy room at night with warm lamp light, a cat sleeping on the desk, soft pastel colors, clean illustration |

## 读图测试卡 · Vision test card

[打开测试卡 · Open the test card](https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/examples/vision-test-card.png)

在仓库目录里问智能体「用 vision-review 读出 examples/vision-test-card.png 里的四个数值和两个按钮」。也可以把测试卡发给支持图片输入的聊天模型。

From the repository, ask the agent to read the chart and buttons in `examples/vision-test-card.png` with `vision-review`. You can also attach the image directly in a chat with a model that supports image input.

<details>
<summary>查看答案 · Reveal the answers</summary>

| 项目 · Element | 内容 · Expected text |
| --- | --- |
| 标题 · Title | 欢迎使用 dsh-media-skills |
| 按钮 · Buttons | 确定 / 取消 |
| 图表 · Chart | Q1 = 210, Q2 = 270, Q3 = 450, Q4 = 630 |
| 注文 · Footnote | 左上角三个圆点是模拟的窗口按钮，不属于正文内容。 |

</details>

[生图技能 · media-tools](../skills/media-tools/SKILL.md) · [读图技能 · vision-review](../skills/vision-review/SKILL.md)
