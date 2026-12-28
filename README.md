<div align="center">

<a href="#paper-boat-prompts"><img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/lotus-lake.webp" alt="A red paper boat on a moonlit lotus lake with two koi. Jump to the prompts." width="100%"></a>

# DSH Media Skills

**Generate images in DeepSeek Harness Desktop. Keep each prompt with its picture.**

[**中文指南**](docs/lang/README_ZH.md) · 豆包 CLI 生图、本地 Stable Diffusion、作品管理与截图审查

[![npm version](https://img.shields.io/npm/v/dsh-media-skills?logo=npm&label=npm&color=007e83)](https://www.npmjs.com/package/dsh-media-skills) [![CI](https://github.com/MJorgin/dsh-media-skills/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/MJorgin/dsh-media-skills/actions/workflows/ci.yml) [![MIT license](https://img.shields.io/badge/license-MIT-536477)](LICENSE)

[**Install**](#install) · [Doubao CLI](#doubao-cli) · [SD WebUI](#local-stable-diffusion) · [Prompts](#paper-boat-prompts) · [Review](#screenshot-review)

</div>

## Install

### Option 1 · Install by package name (recommended)

Open **Plugins** in the DSH sidebar and click **＋ Add plugin** at the top right. If the button is missing, switch to **Installed** first.

1. **Enter the package name.** Copy the line below and paste it into the input field. Leave out `npm install`.

   ```text
   dsh-media-skills
   ```

2. **Choose a registry.** Select **Official npm registry** or **Mainland China mirror**.
3. **Click Install.** Check the package name and source, then click **Install** at the bottom of the dialog.

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/install-en.png" width="500" alt="DSH Add plugin dialog. 1. Enter dsh-media-skills. 2. Choose a registry. 3. Click Install.">

Select **Enable now** when prompted. Otherwise, turn on the plugin in the plugin list. Restart DSH if prompted. Open **Images** in the sidebar. You can browse six examples, import images and reuse prompts without an API key.

### Option 2 · Use the plugin market

If you have **Plugin Market**, open **Discover** and search for `dsh-media-skills`. Check that the author is **MJorgin**, then select **Install → Confirm install** and enable the plugin. If Plugin Market is missing, use option 1.

### Option 3 · Install from GitHub

Open **Plugins → Add plugin**, paste the repository URL below, click **Install** and enable the plugin. The main branch may include unreleased changes.

```text
https://github.com/MJorgin/dsh-media-skills
```

<details>
<summary>Compatibility, specific versions and troubleshooting</summary>

**DSH versions**  ·  For DSH 0.4.x (starting with 0.4.0-rc.1), install plugin 0.8.2 or later. The full Images workspace also supports DSH Desktop 0.2.1 through 0.3.x. Both Skills can register on older hosts starting with DSH 0.1.6-alpha.1. Doubao CLI and local SD WebUI require plugin version 0.8.0 or later. See [older host compatibility](docs/DESKTOP_0.2.md).

**Missing or older version**  ·  Check the installed version in the plugin list. A mirror may take time to sync. During the first 24 hours after a release, DSH builds using [pnpm 11](https://pnpm.io/blog/releases/11.0) may select an older version even with `@latest`. Try again later or switch to **Official npm registry** and enter `dsh-media-skills@0.8.3` in **Add plugin**. In the market's **Choose version** field, enter only `0.8.3`.

[Release notes](https://github.com/MJorgin/dsh-media-skills/releases) · [npm package](https://www.npmjs.com/package/dsh-media-skills)

</details>

<details>
<summary>Update an existing installation or use the terminal</summary>

**Desktop**  ·  If DSH asks you to uninstall a third-party plugin before updating, back up important data first. Follow the prompt and reinstall using option 1.

**Terminal**  ·  If the `dsh` command is available, open Desktop once to initialize its profile and quit the app completely. Run the command below to install or update to 0.8.3, then reopen DSH and check the version.

```sh
dsh plugin --profile desktop add dsh-media-skills@0.8.3
```

</details>

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/workspace-en.webp" alt="DeepSeek Harness with Images open, six inspiration cards and the Doubao CLI picker beside the prompt" width="100%">

## Make your first image

Choose a provider from the **model menu next to the blue arrow**. Open an Inspiration card and click **Use prompt**, or write your own. Pick an aspect ratio and press **⌘/Ctrl + Enter**. Enter alone adds a line break.

**My images** shows the job in progress and puts the result first. Open it to copy the prompt, reuse settings or download the file. Use **← →** to browse and **Esc** to close.

### Doubao CLI

Use your existing Doubao account on macOS or Linux. The [official CLI](https://www.npmjs.com/package/@bytedance/doubao-cli) needs its own sign-in. No separate API key is required. Account limits and charges still apply.

```sh
npm install -g @bytedance/doubao-cli
doubao login
doubao auth status --verify
```

Open **Image settings → Refresh**, then select **Doubao CLI**. The plugin sends the prompt and requested aspect ratio to Doubao and saves one original image in the workspace. Doubao chooses the final pixel dimensions.

<details>
<summary>Show the model picker and CLI troubleshooting</summary>

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/picker-en.webp" alt="Model menu showing Doubao CLI selected and SD WebUI right below it" width="100%">

The plugin looks for both the npm launcher and Node in the same directory under `~/.local/bin`, `~/.npm-global/bin`, `/opt/homebrew/bin`, `/usr/local/bin` or `/usr/bin`. Check the CLI sign-in separately from the Doubao desktop app.

The CLI is a general-purpose agent. Use trusted prompts. Each run starts in a temporary directory with `ask_always` and no automatic approvals. The plugin checks the HTTPS image host at each redirect and stops if a link is missing or unexpected.

</details>

### Local Stable Diffusion

Start a trusted [AUTOMATIC1111 Stable Diffusion WebUI](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/API) with a model and `--api`, then choose **SD WebUI**. DSH sends requests to `127.0.0.1:7860/sdapi/v1/txt2img`. You supply the model and compute. This route has no cloud API fee.

<details>
<summary>Cloudflare Workers AI, SiliconFlow, SenseNova and custom providers</summary>

| Provider | Setup |
| --- | --- |
| Cloudflare Workers AI | In **Image settings → Add a custom provider**, enter the full [Flux Schnell endpoint](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/) with your account ID and a scoped token. The [Free plan](https://developers.cloudflare.com/workers-ai/platform/pricing/) has a daily allocation. Paid plans may charge for overages. |
| SenseNova, SiliconFlow | Add your own key in Image settings. Available models and sizes depend on the provider. |
| OpenAI-compatible image API | Use a trusted custom endpoint and model ID. See the [generation skill](skills/media-tools/SKILL.md) for the Python workflow. |
| Pollinations | The legacy endpoint may [serve only cached images](https://github.com/pollinations/pollinations/blob/main/.claude/skills/pollinations-api/SKILL.md) to anonymous callers. |

</details>

The Images panel remembers your choice. If image generation fails, it will not switch providers. Check the provider’s history after a timeout to avoid submitting the job twice.

## Paper boat prompts

**Try prompt reuse without generating anything.** Save the [rainy street image](https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/shanghai-rain.webp). Click **+** in Images, choose that file and paste the prompt below when importing. Open it in **My images** and click **Use prompt**. Change the setting from Shanghai to your street.

```text
Rain over Shanghai. A red paper boat in a puddle of neon.
A water-level view, shallow focus, 35 mm film grain.
```

<img src="https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/detail-en.webp" alt="Imported red paper boat photograph in My images with its saved prompt, Use prompt and Copy prompt actions" width="100%">

<details>
<summary>Try the cover illustration in a woodcut style</summary>

```text
A red origami boat on a turquoise lotus lake at dusk.
Two golden koi circle beneath it. A full moon rises over misty karst hills.
Indigo and vermilion woodblock print, visible paper fibres, wide composition.
```

[Open the wide cover](https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/docs/showcase/lotus-lake.webp) · [Six more prompts and a vision test card](examples/README.md)

</details>

The two paper boat images were created with OpenAI image generation and imported into DSH for this guide. The prompts are short variations to try. The [six Inspiration images](examples/README.md) were generated with SiliconFlow Kolors.

## Screenshot review

Configure a [vision provider](docs/SETUP_VISION_EN.md) and check the screenshot for sensitive content. By default, `vision-review` tries fallback engines on failure, so more than one provider may receive the same image. To limit delivery to one engine, run `vision.py` with `--provider=NAME`, replacing `NAME` with the engine name.

From a checkout of this repository, try this request with the included test card.

> Use vision-review on `examples/vision-test-card.png`. Read the four bar values and the two button labels. Flag anything you cannot read.

[Check your result](examples/README.md) · [OCR and structured output](skills/vision-review/SKILL.md) · [Using ModLens alongside DSH](docs/COMPARE_MODLENS.md)

Native chat attachments require a model with image input. For diagnostics, run `python3 skills/vision-review/scripts/vision.py --doctor` from the repository. Some checks contact configured providers.

## Privacy and storage

- **Local imports** copy PNG, JPEG or WebP files up to 20 MiB into `uploads/media` in the workspace. Importing does not contact a generation provider. The gallery keeps the latest 60 entries in local storage. Deleting an entry removes the workspace copy and leaves the source file alone.
- **Remote processing** sends prompts to your chosen generator or images to your configured vision provider. Review sensitive material before sending.
- **Credentials** are stored locally in plaintext in `~/.dsh/secrets/media-tools.env` for presets and `~/.dsh/media-desk.json` for custom endpoints. The plugin requests mode `600`. Keep both files private. A changed endpoint requires re-entering the key.

## Contribute

If the workspace helps you, **star the repository** so you can find it again. [Report an issue or suggest a provider](https://github.com/MJorgin/dsh-media-skills/issues). Include the DSH and plugin versions, and remove keys and private images.

<details>
<summary>Run the checks locally</summary>

Use Node.js 22.19+ and Python 3.9+. Image review also uses Pillow. Run the last two commands with Chrome installed to exercise the panel using local fixtures. No live image generation is needed.

```sh
npm test
npm ci --prefix tests/browser
npm test --prefix tests/browser
```

</details>

**English** · [简体中文](docs/lang/README_ZH.md) · [繁體中文](docs/lang/README_ZH_TW.md) · [日本語](docs/lang/README_JA.md) · [한국어](docs/lang/README_KO.md) · [Español](docs/lang/README_ES.md) · [Deutsch](docs/lang/README_DE.md) · [Português](docs/lang/README_PT.md) · [Русский](docs/lang/README_RU.md)

English and Simplified Chinese cover the current release. Other translations may describe earlier versions. [MIT license](LICENSE)
