<div align="center">

<a href="#纸船提示词"><img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/lotus-lake.webp" alt="月下荷塘，红纸船和两尾锦鲤。点击查看提示词" width="100%"></a>

# DSH Media Skills

**DeepSeek Harness 桌面图像工作台<br>用豆包或本地模型生图，保存作品和提示词。**

[![npm 版本](https://img.shields.io/npm/v/dsh-media-skills?logo=npm&label=npm&color=007e83)](https://www.npmjs.com/package/dsh-media-skills) [![自动检查](https://github.com/MJorgin/dsh-media-skills/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/MJorgin/dsh-media-skills/actions/workflows/ci.yml) [![MIT 许可证](https://img.shields.io/badge/license-MIT-536477)](../../LICENSE)

[English](../../README.md) · [**安装教程**](#安装) · [豆包](#豆包-cli) · [本地](#本地-stable-diffusion) · [提示词](#纸船提示词) · [读图](#截图审查)

</div>

## 安装

### 方法一 · 输入包名（推荐）

在 DSH 左栏打开 **插件**，点击右上角的 **＋ 添加插件**。如果看不到按钮，先切到 **已安装**。

1. **填包名**　复制下面这一行，粘贴到输入框。无需输入 `npm install`。

   ```text
   dsh-media-skills
   ```

2. **选安装源**　选择 **npm 官方源**，也可以用 **中国大陆镜像源**。
3. **点安装**　确认包名和来源后，点击窗口底部的 **安装**。

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/install-zh.png" width="500" alt="DSH 添加插件窗口。① 输入 dsh-media-skills，② 选择安装源，③ 点击安装。">

安装完成后点 **立即启用**。如果没有这个按钮，在插件列表中打开对应的开关。按提示重启 DSH。从左栏打开 **图像**。浏览 6 张灵感图、导入图片和复用提示词都无需 API Key。

### 方法二 · 从插件市场安装

如果已有 **插件市场**，在 **发现** 中搜索 `dsh-media-skills`。核对作者为 **MJorgin**，点击 **安装 → 确认安装**，完成后启用插件。没有市场入口时，直接用方法一。

### 方法三 · 从 GitHub 安装

在 **插件 → 添加插件** 中粘贴以下仓库地址，点击 **安装**，完成后启用插件。主分支可能包含尚未发布的更改。

```text
https://github.com/MJorgin/dsh-media-skills
```

<details>
<summary>兼容版本、指定版本与常见问题</summary>

**DSH 版本**　使用 DSH 0.4.x（从 0.4.0-rc.1 起）时，请安装插件 0.8.2 或更高版本。完整图像工作台仍支持 DSH Desktop 0.2.1 至 0.3.x。两项 Skill 从 DSH 0.1.6-alpha.1 起即可注册。豆包 CLI 和本地 SD WebUI 需要插件 0.8.0 或更高版本。另见[旧版兼容说明](../DESKTOP_0.2.md)。

**装到旧版或找不到指定版本**　先在插件列表核对版本。镜像同步可能有延迟，部分使用 [pnpm 11](https://pnpm.io/blog/releases/11.0) 的 DSH 版本在发布后 24 小时内也可能选用上一版，即使写了 `@latest`。可以稍后再试，或切换到 **npm 官方源**，在 **添加插件** 输入框填写 `dsh-media-skills@0.8.2`。如果用的是插件市场的 **指定版本** 栏，只填 `0.8.2`。

[更新记录](https://github.com/MJorgin/dsh-media-skills/releases) · [npm 安装包](https://www.npmjs.com/package/dsh-media-skills)

</details>

<details>
<summary>更新已有插件或使用终端安装</summary>

**桌面端**　若 DSH 提示第三方插件需卸载重装，请先备份重要数据，再按提示卸载并用方法一安装。

**终端**　如果终端能运行 `dsh`，先打开一次桌面应用初始化配置，再完全退出应用。执行下方命令安装或更新至 0.8.2，然后重新打开 DSH 核对版本。

```sh
dsh plugin --profile desktop add dsh-media-skills@0.8.2
```

</details>

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/workspace-zh.webp" alt="DSH 图像工作台实拍，左侧是图像入口，中央是灵感画廊，底部可选择豆包 CLI 和画幅" width="100%">

## 生成第一张图

点击 **底部蓝色箭头旁的模型名** 选择服务。可以直接写画面描述，也可以点开一张灵感图，选 **用这个提示词**。选好画幅，点蓝色箭头或按 **⌘/Ctrl + Enter** 发送，单按 Enter 换行。

**我的图像** 会显示生成进度。新图排在第一张，点开就能复制提示词、复用参数或下载原图。按 **← →** 切图，按 **Esc** 关闭。

### 豆包 CLI

在 macOS 或 Linux 上使用自己的豆包账号，无需另填 API Key。先安装[官方豆包 CLI](https://www.npmjs.com/package/@bytedance/doubao-cli) 并登录。豆包桌面版和 CLI 的登录状态可能不同，生图权限、额度和费用以账号为准。

```sh
npm install -g @bytedance/doubao-cli
doubao login
doubao auth status --verify
```

回到 **图像 → 生图设置**，点 **刷新**，在 **豆包 CLI** 旁点 **选用**。DSH 会把描述和画幅要求发给豆包，再把一张原图保存到工作区。具体像素尺寸由豆包决定。

<details>
<summary>查看模型菜单截图和 CLI 排查方法</summary>

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/picker-zh.webp" alt="底部模型菜单已选中豆包 CLI，下方可切换到本地 SD WebUI" width="100%">

找不到 CLI 时，检查 npm 安装的启动器与 Node 是否在同一目录。插件会检查 `~/.local/bin`、`~/.npm-global/bin`、`/opt/homebrew/bin`、`/usr/local/bin` 和 `/usr/bin`。

豆包 CLI 具备通用工具能力，请仅使用可信的提示词。每次请求在独立临时目录中运行，使用 `ask_always`，插件不会自动批准操作。下载时逐次检查 HTTPS 跳转，缺少链接或图片域名不在允许列表时会停止。

</details>

### 本地 Stable Diffusion

在本机准备好模型，启动可信的 [AUTOMATIC1111 Stable Diffusion WebUI](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/API) 并开启 `--api`。在 DSH 选择 **SD WebUI**，请求只发往 `127.0.0.1:7860/sdapi/v1/txt2img`。本地推理使用自己的算力和存储空间，没有云端 API 调用费。

<details>
<summary>Cloudflare Workers AI、硅基流动、商汤和自定义接口</summary>

| 服务 | 如何配置 |
| --- | --- |
| Cloudflare Workers AI | 在 **生图设置 → 添加自定义提供方** 填入带账号 ID 的 [Flux Schnell 完整地址](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/) 和限权 Token。[Free 方案](https://developers.cloudflare.com/workers-ai/platform/pricing/) 有每日免费额度，付费方案超额可能计费。 |
| 商汤、硅基流动 | 在生图设置中填入自己的 Key，可用模型和分辨率取决于服务商。 |
| OpenAI 兼容生图接口 | 填入可信的服务地址和模型 ID。通过 Python 使用时参见[生图技能](../../skills/media-tools/SKILL.md)。 |
| Pollinations | 保留旧接口，[匿名请求可能只能读取缓存](https://github.com/pollinations/pollinations/blob/main/.claude/skills/pollinations-api/SKILL.md)。 |

</details>

图像面板会记住选择，生图失败时不会自动换用其他服务商。超时后先查看服务商的生成记录，避免重复提交。

## 纸船提示词

**还没配置生图服务，也能先试一次。** 保存[上海雨夜原图](https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/shanghai-rain.webp)，在图像页点 **＋**，导入时填入下面的描述。在「我的图像」点开这张图，选 **用这个提示词**，试着把上海街头换成你家楼下。

```text
上海的雨夜，红纸船漂过水洼里的霓虹。
贴近水面，浅景深，35 毫米胶片颗粒。
```

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/detail-zh.webp" alt="作品详情显示本地导入的红纸船、画幅和提示词，可以点击用这个提示词或复制提示词" width="100%">

<details>
<summary>把同一只纸船画成封面的木刻版画</summary>

```text
暮色中的青绿荷塘，一只朱红色折纸船。
两尾金色锦鲤从船底游过，远处层层山影里升起一轮满月。
靛蓝与朱砂套色木刻，保留纸张纤维，横向长卷构图。
```

[打开荷塘封面](https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/lotus-lake.webp) · [再试六组提示词和一张读图测试卡](../../examples/README.md)

</details>

两张纸船配图由 OpenAI 图像生成工具制作，再导入 DSH 演示。上面是方便改写的简短提示词。[内置的 6 张灵感图](../../examples/README.md) 由硅基流动 Kolors 生成。

## 截图审查

配置[视觉服务商](../SETUP_VISION.md)后，先检查图片里有没有敏感信息。`vision-review` 读图失败时默认会依次尝试备用引擎，同一张图可能发给多家服务商。要限定一家，运行 `vision.py` 时加上 `--provider=NAME`，把 `NAME` 换成引擎名。

在仓库目录里，可以直接试这条指令。

> 用 vision-review 检查 examples/vision-test-card.png，读出四根柱子的数值和两个按钮的文字。看不清的地方请标出来。

[核对答案](../../examples/README.md) · [OCR 和结构化结果](../../skills/vision-review/SKILL.md) · [与 ModLens 共存](../COMPARE_MODLENS.md)

聊天框直接发送附件需要当前聊天模型支持图片输入。要排查读图服务，可在仓库目录运行 `python3 skills/vision-review/scripts/vision.py --doctor`，部分检查会请求已配置的服务商。

## 隐私与存储

- **本地导入**支持 20 MiB 以内的 PNG、JPEG 或 WebP，文件会复制到工作区的 `uploads/media`，导入时不会发给生图服务。画廊在本地保留最近 60 条记录。删除作品会移除工作区副本，导入前的原文件保留。
- **远程处理**时，提示词会发给所选生图服务，读图审查会把图片发给已配置的视觉服务商。发送前请检查敏感内容。
- **凭据**保存在本机明文文件中。预设服务商使用 `~/.dsh/secrets/media-tools.env`，自定义服务使用 `~/.dsh/media-desk.json`。插件尝试将权限设为 `600`。请勿分享这两个文件。修改自定义地址后需重新填写 Key。

## 参与项目

如果这个工作台用得顺手，欢迎点 **Star** 收藏。也可以在 [Issues](https://github.com/MJorgin/dsh-media-skills/issues) 反馈问题或建议接入的模型。请附上 DSH 和插件版本，隐去密钥和私人图片。

<details>
<summary>本地开发与检查</summary>

需要 Node.js 22.19+ 和 Python 3.9+，读图依赖 Pillow。安装 Chrome 后可以执行最后两条命令，用本地样例测试页面，测试不会发起真实生图。

```sh
npm test
npm ci --prefix tests/browser
npm test --prefix tests/browser
```

</details>

[English](../../README.md) · **简体中文** · [繁體中文](README_ZH_TW.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Español](README_ES.md) · [Deutsch](README_DE.md) · [Português](README_PT.md) · [Русский](README_RU.md)

英文和简体中文介绍当前版本，其他译文可能描述旧版。[MIT 许可证](../../LICENSE)
