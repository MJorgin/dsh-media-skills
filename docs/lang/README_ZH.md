<div align="center">

<img src="../readme-hero.png" alt="dsh-media-skills：为 DeepSeek Harness 提供图像生成与审查" width="100%">

# dsh-media-skills

**给 DeepSeek Harness 一个图像工作台。**<br>
生成图片、回看作品，也能让智能体帮你检查截图。

[English](../../README.md) · [快速开始](#快速开始) · [图片审查](#图片审查) · [隐私与服务商](#隐私与服务商) · [常见问题](#常见问题)

</div>

## 一个插件，三种用法

| 想做什么 | 从哪里开始 |
| --- | --- |
| 生成图片 | 侧边栏 **图像 → 底部模型菜单**，可选豆包 CLI、本机 SD WebUI 或已配置的服务商 |
| 导入和复用 | 点 **＋** 导入本地图片，在 **我的图像** 中查看最近 60 条记录 |
| 检查图片 | 请智能体使用 [vision-review](../../skills/vision-review/SKILL.md)，或在聊天中选择支持图片输入的模型 |

## 快速开始

1. 在 DeepSeek Harness Desktop（0.2.1+）打开 **插件 → 添加插件**，选择 **npm 官方源**。
2. 输入 **`dsh-media-skills`**，点击 **安装**。豆包 CLI 和本地 SD WebUI 入口需要插件 **0.8.0 或更高版本**。
3. 在 **已安装插件** 中打开 **dsh-media-skills** 右侧的开关。侧边栏会出现 **图像**，如果还没出现，再重启应用。

如果终端已能运行 `dsh`，也可以从 npm 安装或更新。请先打开一次桌面应用来初始化配置，然后完全退出应用，执行下面的命令后重新打开。

```sh
dsh plugin --profile desktop add dsh-media-skills@latest
```

在 **插件** 中核对版本。部分 DSH 版本使用 [pnpm 11](https://pnpm.io/blog/releases/11.0)，默认会等新版本发布满 24 小时再自动选用，指定 `@latest` 也可能装到旧版。可以等满 24 小时再更新。如果需要立即安装这一版，在 **添加插件** 中输入 `dsh-media-skills@0.8.0`。指定版本可能让 pnpm 对该版本单独豁免等待期。

装好即可浏览灵感、导入图片。生图需要单独选择并配置服务。插件不会自动安装豆包 CLI 或下载模型，使用豆包的用户需要登录自己的账号。

1. 从侧边栏打开 **图像**，点底部发送箭头旁的 **选择模型** 或当前模型名。
2. 选 **豆包 CLI**。也可以从右上角 **生图设置 → 豆包 CLI → 选用** 切换。首次使用先按下文登录。
3. 输入描述，或点开 **灵感** 中的样例，选 **用这个提示词**。选好画幅后点蓝色箭头，或按 **⌘/Ctrl + Enter**。单按 Enter 换行。
4. **我的图像** 会显示生成进度，完成后新图排在第一张。点开可复制提示词、复用参数、下载或删除。按左右方向键切图，Esc 关闭预览。

<img src="../screenshots/panel-works.zh.png" alt="我的图像底部模型菜单，已选中豆包 CLI" width="100%">

## 图像页面

<img src="../screenshots/panel-generate.zh.png" alt="灵感页的六张示例和底部常驻输入框" width="100%">

截图使用[仓库样例](../../examples/README.md)。灵感图和个人作品分开存放。点 **＋** 可导入 20 MiB 以内的 PNG、JPEG 或 WebP，并选填原提示词。导入只在工作区保存副本，不会发给生图服务。

### 豆包 CLI

在终端安装[官方豆包 CLI](https://www.npmjs.com/package/@bytedance/doubao-cli)，首次使用按提示登录。

```sh
npm install -g @bytedance/doubao-cli
doubao login
doubao auth status --verify
```

插件在 macOS 和 Linux 的 `~/.local/bin`、`~/.npm-global/bin`、`/opt/homebrew/bin`、`/usr/local/bin`、`/usr/bin` 中查找 npm 安装的启动器和 Node。装好后在生图设置点刷新。豆包桌面版和 CLI 的登录状态可能不同。

生图使用本机 CLI 登录的豆包账号，不用另填 API Key。额度、计费和生图权限以账号为准。画幅作为要求发给豆包，像素尺寸由它决定。插件为每次请求创建独立临时目录，通过标准输入传入描述，开启 `ask_always`，不会自动批准操作。CLI 具备通用工具能力，请仅提交可信的画面描述。插件只从允许的豆包图片域名下载一张原图，逐次检查跳转。链接缺失或域名异常会停止。

### 其他生图方式

| 方式 | 如何接入与费用 |
| --- | --- |
| **SD WebUI** | 在本机准备模型，启动可信的 [WebUI](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/API) 并开启 `--api`。插件只连接 `127.0.0.1:7860/sdapi/v1/txt2img`。本地推理不收云端 API 费用，需要电脑算力和模型空间。 |
| **Cloudflare Workers AI** | 在 **生图设置 → 添加自定义提供方** 填入带自己账号 ID 的 [Flux Schnell 完整地址](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/) 和限权 Token。[Free 方案](https://developers.cloudflare.com/workers-ai/platform/pricing/) 有每日免费额度，付费方案超额可能计费。 |
| **商汤、硅基流动、自定义端点** | 使用自己的凭据，通过[生图脚本](../../skills/media-tools/scripts/generate.py)请求。支持的模型可选择最高 4K 画布。 |
| **Pollinations** | 保留旧接口。[匿名请求可能只能读取缓存](https://github.com/pollinations/pollinations/blob/main/.claude/skills/pollinations-api/SKILL.md)。 |

面板会记住选择。生成失败不会改用其他服务商。超时后先核对服务商的生成记录，避免重复提交。

## 图片审查

可以让智能体用 `vision-review` 描述本地图片、检查界面截图，或输出结构化观察。脚本支持自行配置的视觉服务商和故障转移；详见 [vision-review/SKILL.md](../../skills/vision-review/SKILL.md)。

聊天里的原生图片附件是 DSH 的独立功能：**当前选择的模型必须支持图片输入**。如果纯文本模型拒绝附件，可切换到视觉模型，或在配置视觉服务商后通过文件路径使用 `vision-review`。安装插件不会让纯文本模型本身获得视觉能力。

## 隐私与服务商

- 预设服务商的 Key 保存在 `~/.dsh/secrets/media-tools.env`，自定义端点和对应的 Key 保存在 `~/.dsh/media-desk.json`。两者都是本机明文文件，插件尝试将权限设为 `600`。请勿提交到仓库。
- 仅配置你信任的地址。修改自定义地址后需要重新填写 Key。读图审查会把图片发送给配置的视觉服务商。
- 图片保存在工作区 `uploads/media`。本地存储记录最近的作品和提示词。确认删除会移除工作区里的文件和记录，不影响导入前的原文件。

详见 [生图技能](../../skills/media-tools/SKILL.md) · [读图配置](../SETUP_VISION.md) · [与 ModLens 共存](../COMPARE_MODLENS.md)。

## 常见问题

**安装后没有图像页面？** 页面需要桌面端 0.2.1+，安装插件后请重启。受支持的旧宿主可单独使用技能；参见[兼容说明](../DESKTOP_0.2.md)。

**生图失败？** 检查选择的服务商、网络、账户余额和频率限制；面板会对常见 HTTP 错误给出提示。

**聊天框拒绝图片？** 确认当前聊天模型支持图片输入；也可以配置视觉服务商后，通过文件路径使用读图技能。

**怎么排查读图技能？** 在仓库目录运行 `python3 skills/vision-review/scripts/vision.py --doctor`。部分检查可能连接已配置的服务商。

## 语言与开发

[English](../../README.md) · **简体中文** · [繁體中文](README_ZH_TW.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Español](README_ES.md) · [Deutsch](README_DE.md) · [Português](README_PT.md) · [Русский](README_RU.md)

英文与简体中文介绍当前图像页面；其他翻译保留供参考，可能描述旧版本。

开发检查需要 Node.js 22.19+ 和 Python 3.9+；读图依赖 Pillow。在仓库目录运行 `npm test`。电脑已安装 Chrome 时，可再运行 `npm ci --prefix tests/browser` 和 `npm test --prefix tests/browser`，用本地样例检查交互并生成截图。测试不会发起真实生图。欢迎通过 [Issues](https://github.com/MJorgin/dsh-media-skills/issues)反馈问题。

[MIT 许可证](../../LICENSE)
