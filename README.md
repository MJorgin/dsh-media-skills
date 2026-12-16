<div align="center">

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/readme-hero.png" alt="dsh-media-skills: image generation and review for DeepSeek Harness" width="100%">

# dsh-media-skills

**An image workspace for DeepSeek Harness.**<br>
Generate images, revisit your work, and ask your agent to review a screenshot.

[简体中文](https://github.com/MJorgin/dsh-media-skills/blob/main/docs/lang/README_ZH.md) · [Quick start](#quick-start) · [Image review](#image-review) · [Privacy](#privacy--providers) · [Troubleshooting](#troubleshooting)

[![npm](https://img.shields.io/npm/v/dsh-media-skills?label=npm)](https://www.npmjs.com/package/dsh-media-skills)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

</div>

## One plugin, three ways to work

| Task | Where to start |
| --- | --- |
| Generate | **Images → Choose model** in the bottom bar. Select Doubao CLI, SD WebUI or a configured provider. |
| Import and reuse | **+** adds a local file. **My images** holds the 60 most recent entries. |
| Review an image | Ask for [vision-review](skills/vision-review/SKILL.md) or use a chat model with image input. |

## Quick start

1. In DeepSeek Harness Desktop (0.2.1+), open **Plugins → Add plugin** and select the official npm registry.
2. Enter **`dsh-media-skills`** and click **Install**. Doubao CLI and local SD WebUI require **0.8.0 or later**.
3. Under **Installed plugins**, turn on **dsh-media-skills**. Open **Images** in the sidebar. Restart the app if the entry has not appeared.

If the `dsh` command is available, you can also install or update from npm in a terminal. Launch the desktop app once to initialize its profile and quit it completely before running this command. Then reopen the app.

```sh
dsh plugin --profile desktop add dsh-media-skills@latest
```

Check the version in **Plugins**. Some DSH builds use [pnpm 11](https://pnpm.io/blog/releases/11.0), which normally waits 24 hours before selecting a new release, even with `@latest`. If an older version appears, retry after that window. To install this specific release immediately, enter `dsh-media-skills@0.8.0` in **Add plugin**. Pinning a version can create a release-age exception for that version.

You can browse examples and import images immediately. Generating requires a provider. The plugin does not install Doubao CLI or download model weights. Each user signs in with their own account.

1. Open **Images** in the sidebar. Click **Choose model** or the current model name next to the send arrow.
2. Select **Doubao CLI**, or open **Image settings → Doubao CLI → Select**. For setup, see below.
3. Enter a description or open an **Inspiration** example and choose **Use prompt**. Select an aspect ratio and press **⌘/Ctrl + Enter** or the blue arrow. Enter alone inserts a line break.
4. **My images** shows the pending job and then the result. Open an image to copy the prompt, reuse settings, download or delete it. Use ←/→ to browse and Esc to close.

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/screenshots/panel-works.png" alt="My images with Doubao CLI selected in the model menu" width="100%">

## The Images page

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/screenshots/panel-generate.png" alt="Inspiration with six bundled examples and a bottom prompt bar" width="100%">

Screenshots use the [bundled examples](examples/README.md). Your own gallery is separate. **+** copies a PNG, JPEG or WebP file up to 20 MiB into your workspace. You can add a prompt. Importing never sends the file to a generation service.

### Doubao CLI

Install the [official npm package](https://www.npmjs.com/package/@bytedance/doubao-cli) and sign in once in a terminal.

```sh
npm install -g @bytedance/doubao-cli
doubao login
doubao auth status --verify
```

On macOS and Linux, the panel checks for the npm launcher and Node in `~/.local/bin`, `~/.npm-global/bin`, `/opt/homebrew/bin`, `/usr/local/bin` and `/usr/bin`. Refresh Image settings after installation. The desktop app login and the CLI login can differ.

The prompt goes to Doubao under the local CLI account. No separate API key is needed. Access and prices depend on that account. Aspect ratio is a request, and Doubao chooses the final dimensions. The plugin uses a fresh temporary directory and `ask_always`, passes the description on stdin and never answers approval prompts. The CLI is a general-purpose agent. Use trusted prompts. The plugin downloads only a single HTTPS image from allowlisted Doubao CDN hosts, checking redirects. A missing link or unexpected host stops the job.

### Other ways to generate

| Choice | Setup and cost |
| --- | --- |
| **SD WebUI** | Run a trusted [local WebUI](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/API) with a model and `--api`. The plugin posts only to `127.0.0.1:7860/sdapi/v1/txt2img`. No cloud API fee for local inference. Model downloads, hardware and electricity are your responsibility. |
| **Cloudflare Workers AI** | Under **Image settings → Add a custom provider**, use the full [Flux Schnell endpoint](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/) with your account ID and a scoped API token. The [Free plan](https://developers.cloudflare.com/workers-ai/platform/pricing/) has a daily allocation. Paid plans can incur overages. |
| **SenseNova, SiliconFlow or a custom endpoint** | Set up your own credentials. The [generation script](skills/media-tools/scripts/generate.py) handles these providers. Compatible models expose canvas sizes up to 4K. |
| **Pollinations** | The legacy endpoint remains selectable. [Anonymous requests may only serve cached images](https://github.com/pollinations/pollinations/blob/main/.claude/skills/pollinations-api/SKILL.md). |

The panel remembers your selection and never retries on another provider. Check account limits before generating. If a job times out, check the provider's history before retrying.

## Image review

Ask the agent to use `vision-review` to describe a local image, inspect a UI screenshot, or produce structured observations. The script supports configured vision providers and a fallback chain; see [vision-review/SKILL.md](skills/vision-review/SKILL.md).

Native chat attachments are a separate DSH feature: the **currently selected model must accept image input**. If a text-only model rejects an attachment, switch to an image-capable model or use a local file path with a configured vision-review provider. Installing this plugin does not turn a text-only model into a vision model.

## Privacy & providers

- Preset keys are stored in `~/.dsh/secrets/media-tools.env`. Custom endpoints and their keys use `~/.dsh/media-desk.json`. These are local plaintext files with mode `600` requested. Keep them out of version control.
- Only use endpoints you trust. Re-enter the key when changing a custom address. Image review sends the file to your configured vision provider.
- Files live in `uploads/media` in the workspace. The panel keeps recent entries and prompts in local storage. Confirmed deletion removes the workspace file and its entry. An imported file's original is untouched.

Details: [generation skill](skills/media-tools/SKILL.md) · [vision setup](docs/SETUP_VISION_EN.md) · [ModLens coexistence](docs/COMPARE_MODLENS.md).

## Troubleshooting

- **No Images page:** the page requires Desktop 0.2.1+ and a restart after installation. The skills can be used separately on supported older hosts; see [compatibility notes](docs/DESKTOP_0.2.md).
- **Generation fails:** check the selected provider, network, account balance and rate limits. The panel reports common HTTP errors where available.
- **An image attachment is rejected:** verify the current chat model supports image input, or use the file-path review workflow with a configured vision provider.
- **Need a diagnostic for image review:** run `python3 skills/vision-review/scripts/vision.py --doctor` from the repository. Some checks may contact configured providers.

## Languages

**English** · [简体中文](docs/lang/README_ZH.md) · [繁體中文](docs/lang/README_ZH_TW.md) · [日本語](docs/lang/README_JA.md) · [한국어](docs/lang/README_KO.md) · [Español](docs/lang/README_ES.md) · [Deutsch](docs/lang/README_DE.md) · [Português](docs/lang/README_PT.md) · [Русский](docs/lang/README_RU.md)

English and Simplified Chinese describe the current Images page. Other translations are retained for reference and may describe earlier versions.

## Development

Requires Node.js 22.19+ and Python 3.9+; image review uses Pillow. Run the repository checks with:

```sh
npm test
```

To exercise the panel with local fixtures and an installed copy of Chrome, run `npm ci --prefix tests/browser` and `npm test --prefix tests/browser`. Real generation is disabled in that test. Screenshots are written to a temporary folder.

The package includes `client.js`, `index.js`, `desktop.js`, the bundle manifest, six examples and both skills. [Examples](examples/README.md) · [Issues](https://github.com/MJorgin/dsh-media-skills/issues) · [MIT license](LICENSE)
