/**
 * Browser half of dsh-media-skills.
 *
 * A full page in the layout's `main` slot plus one navigation row in
 * `sidebar.panellist` — the same pair the shipped Plugins page uses, so the
 * panel behaves like a built-in page instead of a floating popover:
 *
 *   sidebar.panellist  { id, order, label }  -> the icon row
 *   main               { key }               -> the page body
 *
 * Hand-authored in the client module-loader format; React is a baseline
 * module. Styling reads the host's `--dsw-alias-*` tokens so light/dark follow
 * the app theme.
 */
window.__ModuleLoader__.load({
  id: 'dsh-media-skills',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    const React = require('react')
    const h = React.createElement

    const STYLE_ID = 'dsh-media-skills-style'
    const STORE_KEY = 'dsh-media-skills.works'
    const PICK_KEY = 'dsh-media-skills.pick'
    const PANEL_ID = 'media-desk'
    const NS = 'mediaDesk'
    // Both baseline locales live here: the panel is the same page in either
    // language, so a switch re-renders it through the host's locale service.
    const COPY = {
      zh: {
        panel: '图像', title: '图像', 'tab.ideas': '灵感', 'tab.works': '我的图像', 'tab.keys': '生图设置',
        canvas: '画幅', resolution: '分辨率', try: '用这个提示词', browse: '浏览灵感',
        import: '导入本地图片', 'import.prompt': '记录这张图的提示词（可选）', 'import.save': '导入我的图像',
        'import.invalid': '请选择 20 MB 以内、能正常打开的 PNG、JPEG 或 WebP 图片。', imported: '本地导入',
        'import.restart': '导入接口尚未加载，请重启 DSH 后再试。',
        'copy.error': '复制失败', download: '下载原图', missing: '图片不可用', prev: '上一张', next: '下一张',
        'model.changed': '原模型不可用，请重新选择。',
        choose: '选用', chosen: '使用中', refresh: '刷新',
        'cli.setup': '安装官方 CLI 并登录后，点击刷新。', 'cli.account': '使用本机 CLI 登录的豆包账号，提示词会发送给豆包。额度以账号为准。',
        'local.setup': '通过 127.0.0.1:7860 调用已启用 --api 的本地 SD WebUI。', 'legacy': '旧接口可能只能读取缓存。',
        'state.reading': '读取中…', 'state.offline': '无法连接',
        'key.shield': 'Key 保存在本机。请只配置你信任的服务商。',
        'key.keyless': '无 Key', 'key.configured': '已配置 {hint}', 'key.missing': '未配置',
        'label.baseUrl': '地址', 'label.model': '模型', 'label.name': '名称',
        'key.keep': 'API Key（留空表示不改）', 'key.label': 'API Key', 'key.placeholder': '粘贴你的 Key',
        'key.show': '显示', 'key.hide': '隐藏',
        'docs.site': '官网 ↗', 'docs.get': '获取 Key ↗',
        saving: '保存中…', save: '保存',
        'custom.title': '自定义提供方', 'custom.compat': 'OpenAI 兼容',
        'custom.namePlaceholder': '例如 即梦 / 可灵', 'custom.modelPlaceholder': '模型 ID',
        'key.optional': 'API Key（服务不需要就留空）', 'key.optionalPlaceholder': '没有就留空',
        cancel: '取消', add: '添加', 'custom.add': '＋ 添加自定义提供方',
        'tier.ceiling': '该模型最高 {n}px', 'tier.edge': '{n}px 长边',
        generate: '生成', 'generate.running': '生成中…',
        'placeholder.prompt': '描述新图像',
        'error.title': '生成失败。', retry: '重试',
        'empty.works': '还没有图像', 'empty.works.body': '在下方输入描述，或通过「＋」导入本地图片。',
        'zoom.close': '关闭',
        'action.reuse': '复用参数', 'action.copy': '复制提示词', 'action.copied': '已复制',
        'action.open': '打开原图', 'action.delete': '删除', 'action.confirmDelete': '确认删除',
        'model.notConfigured': '选择模型',
        'ratio.smart': '智能',
      },
      en: {
        panel: 'Images', title: 'Images', 'tab.ideas': 'Inspiration', 'tab.works': 'My images', 'tab.keys': 'Image settings',
        canvas: 'Aspect ratio', resolution: 'Resolution', try: 'Use prompt', browse: 'Browse inspiration',
        import: 'Import a local image', 'import.prompt': 'Original prompt (optional)', 'import.save': 'Add to My images',
        'import.invalid': 'Choose a readable PNG, JPEG or WebP image up to 20 MB.', imported: 'Local import',
        'import.restart': 'The import service is unavailable. Restart DSH and try again.',
        'copy.error': 'Copy failed', download: 'Download original', missing: 'Image unavailable', prev: 'Previous', next: 'Next',
        'model.changed': 'Original model unavailable. Select another model.',
        choose: 'Select', chosen: 'Selected', refresh: 'Refresh',
        'cli.setup': 'Install the official CLI, sign in and refresh.', 'cli.account': 'Uses the CLI account on this device. Prompts go to Doubao. Account limits apply.',
        'local.setup': 'Requires local SD WebUI with --api at 127.0.0.1:7860.', 'legacy': 'Legacy endpoint may only serve cached images.',
        'state.reading': 'Loading…', 'state.offline': 'Not connected',
        'key.shield': 'Keys are stored locally. Only configure providers you trust.',
        'key.keyless': 'No key', 'key.configured': 'Configured {hint}', 'key.missing': 'Not configured',
        'label.baseUrl': 'Endpoint', 'label.model': 'Model', 'label.name': 'Name',
        'key.keep': 'API Key (leave empty to keep the current one)', 'key.label': 'API Key',
        'key.placeholder': 'Paste your key',
        'key.show': 'Show', 'key.hide': 'Hide',
        'docs.site': 'Website ↗', 'docs.get': 'Get a key ↗',
        saving: 'Saving…', save: 'Save',
        'custom.title': 'Custom provider', 'custom.compat': 'OpenAI compatible',
        'custom.namePlaceholder': 'e.g. Dreamina / Kling', 'custom.modelPlaceholder': 'Model ID',
        'key.optional': 'API Key (leave empty if the service needs none)',
        'key.optionalPlaceholder': 'Leave empty if none',
        cancel: 'Cancel', add: 'Add', 'custom.add': '＋ Add a custom provider',
        'tier.ceiling': 'This model tops out at {n}px', 'tier.edge': '{n}px long edge',
        generate: 'Generate', 'generate.running': 'Generating…',
        'placeholder.prompt': 'Describe a new image',
        'error.title': 'Generation failed.', retry: 'Retry',
        'empty.works': 'No images yet', 'empty.works.body': 'Describe an image below or use + to import one.',
        'zoom.close': 'Close',
        'action.reuse': 'Reuse settings', 'action.copy': 'Copy prompt', 'action.copied': 'Copied',
        'action.open': 'Open original', 'action.delete': 'Delete', 'action.confirmDelete': 'Confirm delete',
        'model.notConfigured': 'Choose model',
        'ratio.smart': 'Auto',
      },
    }
    // Replaced by the host-bound translate() once apply() sees the locale
    // service; the fallback keeps the bundle renderable on its own.
    let t = (key, params) => {
      const template = COPY.zh[key] ?? key
      if (params === undefined) return template
      return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
    }
    let localeCtx = null
    // Provider tables arrive from the host in both languages; pick the one the
    // panel is speaking right now.
    function englishNow() {
      if (localeCtx === null || typeof localeCtx.getSnapshot !== 'function') return false
      try {
        return String(localeCtx.getSnapshot()?.active ?? 'zh').toLowerCase().startsWith('en')
      } catch { return false }
    }
    // Slot content re-renders when the language changes; the sidebar does the
    // same for the row label through its own locale subscription.
    function useLocale() {
      const [, bump] = React.useState(0)
      React.useEffect(() => {
        if (localeCtx === null || typeof localeCtx.subscribe !== 'function') return undefined
        return localeCtx.subscribe(() => bump((n) => n + 1))
      }, [])
    }

    const CSS = `
.dshm-page {
  --paper: var(--dsw-alias-bg-base, #fff);
  --surface: var(--dsw-alias-bg-elevated, var(--paper));
  --wash: color-mix(in srgb, var(--ink) 6%, var(--paper));
  --ink: var(--dsw-alias-label-primary, #191b1e);
  --muted: var(--dsw-alias-label-secondary, #656870);
  --line: var(--dsw-alias-border-l2, #1017281c);
  --blue: #376ee4;
  position: relative; container-type: inline-size; isolation: isolate;
  height: 100%; min-height: 0; color: var(--ink); background: var(--paper);
  font: 14px/1.5 var(--dsw-font-family, -apple-system, "PingFang SC", system-ui, sans-serif);
}
.dshm-page *, .dshm-page *::before, .dshm-page *::after { box-sizing: border-box; }
.dshm-page :where(button) { font: inherit; cursor: pointer; color: inherit; border: 0; background: none; padding: 0; }
.dshm-page button:disabled { cursor: default; opacity: .5; }
.dshm-page :is(button, a, input):focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
.dshm-page svg { display: block; flex: none; }
.dshm-scroll {
  height: 100%; overflow: auto; overscroll-behavior: contain;
  padding: calc(var(--dsh-frame-top-clearance, 48px) + 10px) clamp(16px, 2.7cqw, 42px) 32px;
}
.dshm-inner { max-width: 1660px; margin: auto; }
.dshm-head, .dshm-tabs, .dshm-controls, .dshm-actions, .dshm-bar {
  display: flex; align-items: center; gap: 8px;
}
.dshm-head h1 { font: inherit; font-size: 25px; line-height: 1.3; font-weight: 650; letter-spacing: -.035em; margin: 0 auto 0 0; }
.dshm-page .dshm-pick[aria-expanded], .dshm-page .dshm-pill { -webkit-app-region: no-drag; }
.dshm-controls > :first-child .dshm-pick { background: var(--wash); color: var(--ink); font-weight: 500; }
.dshm-krow .dshm-install { white-space: pre-wrap; color: var(--ink); background: var(--wash); border-radius: 10px; padding: 10px; margin: 0; user-select: text; overflow-wrap: anywhere; font-size: 12px; }
.dshm-krow .dshm-service { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dshm-service b { font-weight: 550; }
.dshm-page .dshm-service .dshm-pill { height: 30px; }
.dshm-service p { margin: 5px 0 0; color: var(--muted); font-size: 12px; }
.dshm-tabs { margin: 20px 0 16px; gap: 5px; }
.dshm-page .dshm-pill, .dshm-page .dshm-icon, .dshm-page .dshm-send {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 36px; padding: 0 16px; font-size: 13px; font-weight: 500; white-space: nowrap;
  color: var(--muted); border-radius: 999px; text-decoration: none; transition: background .16s, color .16s;
}
.dshm-page .dshm-icon, .dshm-page .dshm-send { width: 36px; flex: none; padding: 0; color: inherit; }
.dshm-page :is(.dshm-pill,.dshm-icon):is(:hover,[aria-pressed="true"]) { background: var(--wash); color: var(--ink); }
.dshm-page .dshm-pill[aria-pressed="true"] { font-weight: 600; background: var(--wash); }
.dshm-page .dshm-line { border: 1px solid var(--line); }
.dshm-page .dshm-primary, .dshm-page .dshm-primary:hover, .dshm-page .dshm-send { background: var(--blue); color: white; }
.dshm-page :is(.dshm-send,.dshm-primary):hover:enabled { background: #2559c5; }
.dshm-page .dshm-danger, .dshm-page .dshm-danger:hover { color: #d74b40; }
.dshm-page .dshm-count { font-size: 11px; font-weight: 450; color: var(--muted); }
.dshm-grid { display: grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap: clamp(8px,1cqw,16px); }
.dshm-grid[data-ideas=true] { grid-template-columns: repeat(3,minmax(0,1fr)); }
.dshm-tile {
  position: relative; overflow: hidden; border-radius: clamp(12px,1.5cqw,20px);
  background: var(--wash); aspect-ratio: 4/5; min-width: 0; isolation: isolate;
}
.dshm-grid[data-ideas=true] .dshm-tile { aspect-ratio: 5/4; }
.dshm-page .dshm-thumb { display: block; width: 100%; height: 100%; text-align: left; }
.dshm-page .dshm-thumb:focus-visible { outline-offset: -4px; }
.dshm-thumb img {
  width: 100%; height: 100%; display: block; object-fit: cover;
  transition: transform .4s cubic-bezier(.2,.7,.2,1), opacity .28s; opacity: 0;
}
.dshm-thumb img[data-ready=true] { opacity: 1; }
.dshm-caption {
  display: flex; flex-direction: column; position: absolute; inset: auto 0 0;
  padding: 46px 52px 15px 16px; color: white; background: linear-gradient(transparent, #0009);
  opacity: 0; transition: opacity .18s; pointer-events: none;
}
.dshm-caption b, .dshm-caption small { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.dshm-caption b { font-size: 14px; font-weight: 550; }
.dshm-caption small { opacity: .84; margin-top: 2px; font-size: 11px; }
.dshm-page .dshm-quick {
  position: absolute; right: 12px; bottom: 13px; color: #191b1e; background: #fffffff0; opacity: 0;
  height: 32px; width: 32px; transition: opacity .18s, transform .18s;
}
.dshm-page .dshm-quick:hover { color: #191b1e; background: white; transform: translateY(-2px); }
.dshm-tile:is(:hover,:focus-within) img { transform: scale(1.04); }
.dshm-grid[data-ideas=true] .dshm-caption, .dshm-tile:is(:hover,:focus-within) :is(.dshm-caption,.dshm-quick) { opacity: 1; }
@media (hover: none) {
  .dshm-page .dshm-quick { display: none; }
}
.dshm-pending, .dshm-missing, .dshm-empty {
  display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px;
  text-align: center; color: var(--muted); font-size: 13px;
}
.dshm-empty { min-height: 40vh; }
.dshm-empty strong { color: var(--ink); font-size: 17px; font-weight: 550; }
.dshm-missing { height: 100%; }
.dshm-pending::before {
  content: ""; inset: 0; position: absolute; z-index: -1;
  background: linear-gradient(110deg, transparent 35%, #879dd222 50%, transparent 65%) 100% 0 / 320% 100%;
  animation: dshm-sweep 2s infinite;
}
.dshm-spinner { display: inline-block; width: 18px; height: 18px; border: 2px solid; border-right-color: transparent; border-radius: 50%; animation: dshm-spin .95s infinite linear; }
@keyframes dshm-sweep { to { background-position: 0 0; } }
@keyframes dshm-spin { to { transform: rotate(360deg); } }

/* Anchor to the panel, never the host sidebar. The measured footer also
   reserves enough scroll space for the last row when the draft grows. */
.dshm-dock {
  position: absolute; bottom: 0; inset-inline: 0; display: grid; justify-items: center;
  padding: 40px 16px max(18px, env(safe-area-inset-bottom)); pointer-events: none;
  background: linear-gradient(transparent, var(--paper) 94%);
}
.dshm-box {
  position: relative; width: min(790px,100%); pointer-events: auto;
  padding: 9px; border-radius: 29px; border: 1px solid var(--line);
  background: var(--surface); box-shadow: 0 2px 7px #1017250a, 0 12px 44px #10172514;
}
.dshm-box:focus-within { border-color: color-mix(in srgb, var(--blue) 45%, var(--line)); }
.dshm-field {
  display: block; flex: 1; width: 0; min-width: 0; resize: none; font: inherit; font-size: 15px;
  line-height: 24px; padding: 6px 0; min-height: 36px; max-height: min(160px,26vh);
  color: inherit; border: 0; background: transparent; outline: 0;
}
.dshm-field::placeholder { color: var(--muted); opacity: .82; }
.dshm-controls { gap: 2px; }
.dshm-page .dshm-pick { display: inline-flex; align-items: center; gap: 6px; padding: 0 10px; font-size: 12.5px; height: 32px; border-radius: 16px; color: var(--muted); }
.dshm-pick span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; max-width: min(14cqw,140px); }
.dshm-page .dshm-pick:hover, .dshm-page .dshm-pick[aria-expanded=true], .dshm-page .dshm-choice[aria-pressed=true] { background: var(--wash); color: var(--ink); }
.dshm-menu {
  position: absolute; right: 6px; bottom: calc(100% + 10px); z-index: 2; overflow: auto; overscroll-behavior: contain;
  max-height: min(46vh,390px); width: min(320px,100%); border: 1px solid var(--line); border-radius: 18px;
  padding: 8px; background: var(--surface); box-shadow: 0 8px 42px #0002;
}
.dshm-menu .dshm-choice { width: 100%; padding: 10px; border-radius: 11px; display: flex; align-items: center; gap: 8px; font-size: 13px; text-align: left; overflow-wrap: anywhere; }
.dshm-menu .dshm-choice:hover:enabled { background: var(--wash); }
.dshm-choice small { display: block; font-size: 11px; color: var(--muted); }
.dshm-choice svg { margin-left: auto; }
.dshm-menu-label { display: flex; justify-content: space-between; padding: 8px 7px; font-size: 12px; color: var(--muted); }
.dshm-ratios, .dshm-tiers { display: grid; gap: 3px; grid-template-columns: repeat(4,1fr); }
.dshm-ratios .dshm-choice, .dshm-tiers .dshm-choice { justify-content: center; font-size: 12px; flex-direction: column; gap: 5px; padding: 8px 0; }
.dshm-tiers { grid-template-columns: repeat(3,1fr); }
.dshm-glyph { display: grid; place-items: center; height: 20px; }
.dshm-glyph i { border: 1.4px solid currentColor; border-radius: 3px; }
.dshm-alert { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; color: var(--muted); font-size: 13px; margin: 4px 5px 10px 12px; }
.dshm-alert span { flex: 1; max-height: 18vh; overflow: auto; overflow-wrap: anywhere; }
.dshm-alert button { color: var(--blue); }
.dshm-dialog {
  padding: 0; color: var(--ink); background: var(--surface); width: min(1040px,94cqw);
  max-width: 96vw; max-height: 88vh; border: 0; border-radius: 20px; box-shadow: 0 20px 90px #0003; margin: auto;
}
.dshm-dialog::backdrop { background: #05091580; backdrop-filter: blur(6px); }
.dshm-view { display: grid; grid-template-columns: minmax(0,1fr) minmax(280px,32%); }
.dshm-stage { display: grid; place-items: center; min-height: 320px; height: min(76vh,710px); background: var(--wash); }
.dshm-stage img { width: 100%; height: 100%; object-fit: contain; min-height: 0; }
.dshm-details { padding: 20px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.dshm-details h2, .dshm-details p { margin: 0; font-size: 15px; overflow-wrap: anywhere; }
.dshm-details p { font-size: 14px; line-height: 1.75; white-space: pre-wrap; overflow: auto; max-height: 32vh; }
.dshm-details small { color: var(--muted); overflow-wrap: anywhere; }
.dshm-actions { flex-wrap: wrap; }
.dshm-details .dshm-actions:last-child { margin-top: auto; }
.dshm-actions .dshm-icon:last-child { margin-left: auto; }
.dshm-details textarea { width: 100%; padding: 10px; border-radius: 12px; background: var(--wash); color: inherit; border: 1px solid var(--line); font: inherit; resize: vertical; }
.dshm-page .dshm-settings { max-width: 680px; margin: auto; }
.dshm-settings .dshm-head { margin-bottom: 18px; }
@container (max-width: 930px) { .dshm-grid { grid-template-columns: repeat(4,minmax(0,1fr)); } }
@container (max-width: 740px) {
  .dshm-grid { grid-template-columns: repeat(3,minmax(0,1fr)); }
  .dshm-grid[data-ideas=true] { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .dshm-view { grid-template-columns: 1fr; }
  .dshm-stage { height: 40vh; min-height: 0; }
  .dshm-details { padding: 14px 18px; gap: 10px; }
}
@container (max-width: 620px) {
  .dshm-bar { flex-wrap: wrap; gap: 4px; }
  .dshm-box { border-radius: 24px; }
  .dshm-controls { order: 3; width: 100%; padding-left: 4px; }
  .dshm-pick span { max-width: 32cqw; }
  .dshm-menu { right: 0; }
  .dshm-tabs { margin: 14px 0; }
  .dshm-page .dshm-pill { padding: 0 12px; }
  .dshm-head .dshm-pill span { display: none; }
  .dshm-head .dshm-pill { width: 36px; padding: 0; }
  .dshm-keys .dshm-krow .kf { grid-template-columns: 1fr; }
}
@container (max-width: 520px) {
  .dshm-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .dshm-grid[data-ideas=true] .dshm-tile { aspect-ratio: 4/5; }
  .dshm-caption { padding: 36px 12px 12px; }
  .dshm-quick { display: none !important; }
}
@media (prefers-reduced-motion: reduce) {
  .dshm-page *, .dshm-page *::before { animation: none !important; transition: none !important; }
}

.dshm-shield { display: flex; gap: 10px; align-items: flex-start; max-width: 680px; margin: 20px 0 0;
  font-size: 12.5px; line-height: 1.65; color: var(--dsw-alias-label-tertiary, #81858c); }
.dshm-shield svg { flex: none; margin-top: 2px; color: var(--dsw-alias-label-tertiary, #81858c); }
.dshm-keywrap { position: relative; }
.dshm-keywrap .dshm-input { padding-right: 38px; }
.dshm-eye { position: absolute; right: 3px; top: 50%; transform: translateY(-50%); width: 26px; height: 26px;
  display: flex; align-items: center; justify-content: center; border: 0; border-radius: 6px; padding: 0;
  background: none; color: var(--dsw-alias-label-tertiary, #81858c); cursor: pointer; }
.dshm-eye:hover { color: var(--dsw-alias-label-primary, #0f1115); background: var(--dsw-alias-bg-layer-2, #f2f3f5); }

.dshm-keys { margin-top: 24px; display: grid; gap: 14px; max-width: 680px; }
.dshm-krow { border: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.12)); border-radius: 12px; padding: 16px; display: grid; gap: 10px; }
.dshm-krow .kh { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.dshm-krow .kh b { font-size: 14px; font-weight: 500; }
.dshm-krow .kh span { font-size: 12px; color: var(--dsw-alias-label-tertiary, #81858c); }
.dshm-krow .kh span::before { content: ""; display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 6px; background: #2f7d5c; vertical-align: 1px; }
.dshm-krow[data-off="true"] .kh span::before { background: var(--dsw-alias-label-caption, #adb2b8); }
.dshm-krow .kf { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.dshm-krow .kf.full { grid-template-columns: 1fr; }
.dshm-lab { display: block; font-size: 11.5px; color: var(--dsw-alias-label-tertiary, #81858c); margin-bottom: 4px; }
.dshm-input {
  width: 100%; box-sizing: border-box; height: 32px; padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.12)); border-radius: 8px;
  background: var(--dsw-alias-bg-base, #fff); color: inherit; font: inherit; font-size: 13px; outline: none;
}
.dshm-input:focus { border-color: var(--dsw-alias-label-tertiary, #81858c); }
.dshm-kfoot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dshm-kfoot a { font-size: 12px; color: var(--dsw-alias-label-tertiary, #81858c); text-decoration: none; }
.dshm-kfoot a:hover { text-decoration: underline; }
.dshm-save {
  height: 30px; padding: 0 16px; border-radius: 15px; border: 0; cursor: pointer;
  background: var(--dsw-alias-button-primary-fill, #0f1115); color: var(--dsw-alias-label-primary-foreground, #fff);
  font: inherit; font-size: 12.5px;
}
.dshm-save:disabled { opacity: .5; cursor: default; }
.dshm-addrow { margin-top: 4px; height: 34px; border-radius: 17px; border: 1px dashed var(--dsw-alias-border-l2, rgba(0,0,0,.2)); background: none; cursor: pointer; font: inherit; font-size: 13px; color: var(--dsw-alias-label-tertiary, #81858c); }
.dshm-err { margin-top: 10px; font-size: 12.5px; color: #c0392b; }
`

    function ensureStyles() {
      let style = document.getElementById(STYLE_ID)
      if (style === null) {
        style = document.createElement('style')
        style.id = STYLE_ID
        document.head.appendChild(style)
      }
      // The bundle can be swapped live (client HMR): keep the sheet in sync with
      // the code that is running now instead of reusing the previous version's.
      if (style.textContent !== CSS) style.textContent = CSS
    }

    function PanelIcon() {
      return h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
        h('rect', { x: 1.8, y: 2.6, width: 12.4, height: 10.8, rx: 1.8 }),
        h('circle', { cx: 5.4, cy: 6.2, r: 1.1 }),
        h('path', { d: 'M2.4 11.6l3.4-3.1 2.5 2.2 2.2-1.9 3.1 2.8' }))
    }

    async function api(path, init) {
      const response = await fetch(`/media${path}`, { headers: { 'content-type': 'application/json' }, ...init })
      const body = await response.json().catch(() => ({}))
      if (path === '/import' && !response.ok) {
        if (response.status === 404) throw new Error(t('import.restart'))
        if ([413, 415].includes(response.status)) throw new Error(t('import.invalid'))
      }
      if (!response.ok) throw new Error(body.message ?? `HTTP ${response.status}`)
      return body
    }

    function loadWorks() {
      try {
        const raw = localStorage.getItem(STORE_KEY)
        const parsed = raw === null ? [] : JSON.parse(raw)
        return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === 'string' && typeof item.src === 'string').slice(0, 60) : []
      } catch { return [] }
    }

    /** The picker choice from last visit; a corrupt or absent record reads as empty. */
    function readPick() {
      try {
        const raw = JSON.parse(localStorage.getItem(PICK_KEY) ?? '{}')
        return typeof raw === 'object' && raw !== null ? raw : {}
      } catch {
        return {}
      }
    }

    function saveWorks(works) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(works.slice(0, 60))) } catch { /* storage blocked */ }
    }

    function titleOf(prompt) {
      const clean = String(prompt).replace(/\s+/g, ' ').trim()
      return clean.length > 18 ? `${clean.slice(0, 18)}…` : clean
    }

    /** Canvases the panel offers; `smart` lets the provider pick its own default. */
    const RATIOS = [
      { id: 'smart', label: '', w: 0, h: 0 }, // label comes from the dictionary
      { id: '1:1', label: '1:1', w: 1, h: 1 },
      { id: '9:16', label: '9:16', w: 9, h: 16 },
      { id: '16:9', label: '16:9', w: 16, h: 9 },
      { id: '3:4', label: '3:4', w: 3, h: 4 },
      { id: '4:3', label: '4:3', w: 4, h: 3 },
      { id: '2:3', label: '2:3', w: 2, h: 3 },
      { id: '3:2', label: '3:2', w: 3, h: 2 },
      { id: '4:5', label: '4:5', w: 4, h: 5 },
      { id: '5:4', label: '5:4', w: 5, h: 4 },
      { id: '9:21', label: '9:21', w: 9, h: 21 },
      { id: '21:9', label: '21:9', w: 21, h: 9 },
    ]
    /** Long-edge tiers; the provider's own ceiling wins when it is smaller. */
    const TIERS = [['1K', 1024], ['2K', 2048], ['4K', 4096]]

    /** WxH for one ratio at one tier, snapped to a multiple of 8; '' means let the provider decide. */
    function sizeOf(ratio, tier, ceiling) {
      if (ratio.w === 0) return ''
      const long = Math.min(TIERS.find(([id]) => id === tier)?.[1] ?? 1024, ceiling ?? 1024)
      const [w, h] = ratio.w >= ratio.h
        ? [long, (long * ratio.h) / ratio.w]
        : [(long * ratio.w) / ratio.h, long]
      const snap = (n) => Math.max(8, Math.round(n / 8) * 8)
      return `${snap(w)}x${snap(h)}`
    }

    function ShieldIcon() {
      return h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('path', { d: 'M12 3l7 3v5.6c0 4.4-3 8.1-7 9.4-4-1.3-7-5-7-9.4V6l7-3z' }),
        h('path', { d: 'M9.2 12.3l2 2 3.6-3.9' }))
    }

    function EyeIcon({ open }) {
      const box = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
      return open
        ? h('svg', box, h('path', { d: 'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z' }), h('circle', { cx: 12, cy: 12, r: 2.6 }))
        : h('svg', box, h('path', { d: 'M3 3l18 18' }), h('path', { d: 'M10.6 6.1A11 11 0 0 1 12 6c6.4 0 10 6 10 6a17.5 17.5 0 0 1-3.2 4' }), h('path', { d: 'M6.4 7.9A17.3 17.3 0 0 0 2 12s3.6 6 10 6a10.9 10.9 0 0 0 4.3-.9' }))
    }

    /** Clipboard, with a fallback for pages that are not a secure context. */
    function copyText(text) {
      if (navigator.clipboard !== undefined && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text))
      }
      return Promise.resolve(fallbackCopy(text))
    }

    function fallbackCopy(text) {
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.top = '-1000px'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        area.remove()
        return ok === true
      } catch {
        return false
      }
    }

    const IDEAS = [
      ['fox-forest', '秋日水彩', 'Autumn watercolor', '一只狐狸坐在秋日森林里，柔和的暖光，水彩绘本插画风格。', 'A watercolor fox sitting in an autumn forest, soft warm light, storybook illustration style.'],
      ['ink-landscape', '水墨山水', 'Ink landscape', '水墨风格中国山水画，孤舟蓑笠翁，留白意境，高清。', 'Chinese ink landscape with a lone boat, a fisherman in a straw hat and generous negative space.'],
      ['cyberpunk', '霓虹雨夜', 'Neon nights', '赛博朋克城市夜景，霓虹灯，雨夜反光，电影感，高清。', 'Cyberpunk city at night, neon lights and rain reflections, cinematic detail.'],
      ['cozy-room', '微缩房间', 'Miniature room', '等距视角的温馨夜间小屋，台灯发出暖光，一只猫在桌上睡觉，柔和粉彩色，干净的插画。', 'Isometric cozy room at night with warm lamp light, a cat sleeping on the desk, soft pastel colors, clean illustration.'],
      ['cat-astronaut', '太空漫游', 'Space explorer', '一只戴着宇航员头盔的橘猫，星空背景，卡通风格，高清。', 'A ginger cat in a space helmet, starry sky, detailed cartoon style.'],
      ['laptop-poster', '极简静物', 'Minimal still life', '极简产品海报，白色笔记本电脑，柔和阴影，浅色背景，高清。', 'Minimal product poster, white laptop, soft shadow, pale background, high definition.'],
    ]

    const paths = {
      plus: 'M12 4v16M4 12h16',
      send: 'M12 20V4m-7 7 7-7 7 7',
      down: 'm6 9 6 6 6-6',
      left: 'm15 5-7 7 7 7',
      right: 'm9 5 7 7-7 7',
      close: 'm6 6 12 12M6 18 18 6',
      check: 'm4 12 5 5L20 6',
      tune: 'M3 7h3m4 0h11M3 17h11m4 0h3M6 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m8 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
      frame: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 16l5-5 5 5 3-3 5 5M15 8h.01',
      reuse: 'm15 5 4 4M4 20l5-1L21 7l-4-4L5 15z',
      download: 'M12 3v12m5-5-5 5-5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
      remove: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    }
    function icon(name, size = 18) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: paths[name] }))
    }
    function iconButton(name, label, onClick, props = {}) {
      return h('button', { type: 'button', className: 'dshm-icon', title: label, 'aria-label': label, onClick, ...props }, icon(name))
    }

    /** Popovers share the footprint of the composer, including in a narrow host pane. */
    function Controls({ providers, active, model, onModel, ratio, setRatio, tier, setTier, size, loading, settings }) {
      const [open, show] = React.useState('')
      const controls = React.useRef(null)
      React.useEffect(() => {
        if (!open) return
        const close = (e) => { if (!controls.current?.contains(e.target)) show('') }
        const escape = (e) => {
          if (e.key !== 'Escape') return
          controls.current?.querySelector('[aria-expanded="true"]')?.focus()
          show('')
        }
        document.addEventListener('pointerdown', close)
        document.addEventListener('focusin', close)
        document.addEventListener('keydown', escape)
        return () => {
          document.removeEventListener('pointerdown', close)
          document.removeEventListener('focusin', close)
          document.removeEventListener('keydown', escape)
        }
      }, [open])
      const picker = (id, value, options) => h('div', null,
        h('button', {
          className: 'dshm-pick', 'aria-expanded': open === id, title: t(id) + ' · ' + value,
          onClick: () => show(open === id ? '' : id),
        }, h('span', null, value), icon('down', 13)),
        open === id && h('div', { className: 'dshm-menu', 'aria-label': t(id), role: 'group' }, options()))
      const smart = ratio.w === 0
      const showTier = !smart && !active?.desktop && model?.maxEdge >= 1024
      const sizeName = smart ? t('ratio.smart') : ratio.id + (showTier ? ' · ' + tier : '')
      return h('div', { className: 'dshm-controls', ref: controls },
        picker('label.model', loading ? t('state.reading') : modelLabel(model) || t('model.notConfigured'), () => [
          ...providers.flatMap((provider) => modelsOf(provider).map((item) => {
            const current = active?.id === provider.id && model?.id === item.id
            const desc = englishNow() ? item.descEn || item.desc : item.desc
            const detail = provider.desktop ? desc : [provider.label, provider.configured ? desc : t('key.missing')].filter(Boolean).join(' · ')
            return h('button', {
              className: 'dshm-choice', key: JSON.stringify([provider.id, item.id]),
              disabled: !provider.configured && !provider.desktop, 'aria-pressed': current,
              onClick: () => { if (provider.configured) onModel(provider.id, item.id); else settings(); show('') },
            }, h('span', null, modelLabel(item), h('small', null, detail)),
            current && icon('check', 15))
          })),
          h('button', { className: 'dshm-choice', key: 'settings', onClick: settings }, icon('tune', 16), t('tab.keys')),
        ]),
        !active?.fixedSize && picker('canvas', sizeName, () => h(React.Fragment, null,
          h('div', { className: 'dshm-menu-label' }, t('canvas'), size && h('span', null, size.replace('x', ' × '))),
          h('div', { className: 'dshm-ratios' }, RATIOS.map((shape) => {
            const scale = 19 / Math.max(shape.w, shape.h, 1)
            return h('button', {
              key: shape.id, className: 'dshm-choice', 'aria-pressed': ratio.id === shape.id, onClick: () => { setRatio(shape); if (active?.desktop || !shape.w) show('') },
            }, h('span', { className: 'dshm-glyph' }, h('i', { style: {
              width: shape.w * scale || 18, height: shape.h * scale || 18, borderStyle: shape.w ? 'solid' : 'dashed',
            } })), shape.label || t('ratio.smart'))
          })),
          showTier && h('div', { className: 'dshm-menu-label' }, t('resolution')),
          showTier && h('div', { className: 'dshm-tiers' }, TIERS.map(([id, edge]) => {
            const ceiling = model?.maxEdge ?? 1024
            return h('button', {
              className: 'dshm-choice', key: id, disabled: edge > ceiling, 'aria-pressed': tier === id,
              title: edge > ceiling ? t('tier.ceiling', { n: ceiling }) : t('tier.edge', { n: edge }),
              onClick: () => { setTier(id); show('') },
            }, id)
          })))))
    }

    function modelLabel(model) {
      return englishNow() && model?.label === '豆包 CLI' ? 'Doubao CLI' : model?.label
    }

    function modelsOf(provider) {
      return provider.models?.length ? provider.models : [{ id: provider.model || '', label: provider.label, maxEdge: 1024 }]
    }

    function Picture({ item, thumb = false }) {
      const [failed, setFailed] = React.useState(false)
      if (failed) return h('div', { className: 'dshm-missing' }, icon('frame', 24), t('missing'))
      return h('img', {
        src: item.src, alt: item.title, loading: thumb ? 'lazy' : 'eager', decoding: 'async',
        onLoad: (e) => { e.currentTarget.dataset.ready = 'true' }, onError: () => setFailed(true),
      })
    }

    function Tile({ item, onOpen, onReuse }) {
      return h('div', { className: 'dshm-tile' },
        h('button', { className: 'dshm-thumb', 'aria-label': item.title, onClick: onOpen },
          h(Picture, { item, thumb: true }),
          h('span', { className: 'dshm-caption' }, h('b', null, item.title),
            !item.idea && h('small', null, specs(item)))),
        item.prompt && iconButton('reuse', item.providerId ? t('action.reuse') : t('try'), onReuse, { className: 'dshm-icon dshm-quick' }))
    }

    function specs(item) {
      return [item.imported ? t('imported') : modelLabel({ label: item.model }), String(item.size || '').replace('x', ' × '),
        item.at && new Date(item.at).toLocaleDateString(englishNow() ? 'en-US' : 'zh-CN')].filter(Boolean).join(' · ')
    }

    /** Native dialog provides background inertness, focus containment and Escape. */
    function Viewer({ item, count, index, move, close, reuse, remove, saveImport }) {
      const dialog = React.useRef(null)
      const [copied, setCopied] = React.useState('')
      const [confirming, confirm] = React.useState(false)
      const [pending, setPending] = React.useState(false)
      const [error, setError] = React.useState('')
      const [caption, describe] = React.useState('')
      const importing = Boolean(item.blob)
      React.useEffect(() => {
        const node = dialog.current
        node.showModal()
        return () => node.close()
      }, [])
      const act = async (action) => {
        setPending(true)
        try { await action(); close() } catch (e) { setError(e.message); setPending(false) }
      }
      const copy = async () => setCopied(await copyText(item.prompt) ? 'action.copied' : 'copy.error')
      const navigate = (e) => {
        if (importing || pending || e.altKey || e.ctrlKey || e.metaKey) return
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          move(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }
      return h('dialog', {
        className: 'dshm-dialog', ref: dialog, 'aria-label': item.title, onKeyDown: navigate,
        onCancel: (e) => { e.preventDefault(); if (!pending) close() },
        onClick: (e) => { if (e.target === e.currentTarget && !pending) close() },
      }, h('div', { className: 'dshm-view' },
        h('div', { className: 'dshm-stage' }, h(Picture, { item })),
        h('div', { className: 'dshm-details' },
          h('div', { className: 'dshm-actions' },
            !importing && count > 1 && h(React.Fragment, null,
              iconButton('left', t('prev'), () => move(-1), { disabled: pending }),
              h('small', null, (index + 1) + ' / ' + count),
              iconButton('right', t('next'), () => move(1), { disabled: pending })),
            iconButton('close', t('zoom.close'), close, { disabled: pending })),
          h('h2', null, item.title),
          h('small', null, specs(item)),
          importing
            ? h('textarea', { value: caption, rows: 4, placeholder: t('import.prompt'), 'aria-label': t('import.prompt'), onChange: (e) => describe(e.target.value) })
            : item.prompt && item.prompt !== item.title && h('p', null, item.prompt),
          error && h('div', { className: 'dshm-err', role: 'alert' }, error),
          importing
            ? h('div', { className: 'dshm-actions' },
                h('button', { className: 'dshm-pill dshm-primary', disabled: pending, onClick: () => act(() => saveImport(caption.trim())) }, pending ? t('saving') : t('import.save')))
            : h(React.Fragment, null,
                item.prompt && h('div', { className: 'dshm-actions' },
                  h('button', { className: 'dshm-pill dshm-primary', disabled: pending, onClick: reuse }, icon('reuse', 15), item.providerId ? t('action.reuse') : t('try')),
                  h('button', { className: 'dshm-pill dshm-line', disabled: pending, onClick: copy }, t(copied || 'action.copy'))),
                confirming
                  ? h('div', { className: 'dshm-actions' },
                      h('button', { className: 'dshm-pill dshm-danger dshm-line', disabled: pending, onClick: () => act(remove) }, t('action.confirmDelete')),
                      h('button', { className: 'dshm-pill', disabled: pending, onClick: () => confirm(false) }, t('cancel')))
                  : h('div', { className: 'dshm-actions' },
                      h('a', { className: 'dshm-pill dshm-line', href: item.src, target: '_blank', rel: 'noreferrer' }, t('action.open')),
                      h('a', { className: 'dshm-icon', href: item.src, title: t('download'), 'aria-label': t('download'), download: item.file?.split(/[\\/]/).pop() || item.id + '.jpg' }, icon('download')),
                      !item.idea && iconButton('remove', t('action.delete'), () => confirm(true), { className: 'dshm-icon dshm-danger' }))))))
    }

    function KeysTab({ status, onSaved, selected, choose }) {
      const providers = status?.providers ?? []
      const [drafts, setDrafts] = React.useState({})
      const [saving, setSaving] = React.useState(null)
      const [error, setError] = React.useState(null)
      const [adding, setAdding] = React.useState(false)
      const [reveal, setReveal] = React.useState({})
      const [form, setForm] = React.useState({ label: '', baseUrl: '', model: '', key: '' })
      const toggleReveal = (id) => setReveal((all) => ({ ...all, [id]: all[id] !== true }))

      const draftOf = (provider) => ({
        baseUrl: provider.baseUrl ?? '',
        model: provider.model ?? '',
        key: '',
        ...(drafts[provider.id] ?? {}),
      })
      const edit = (id, patch) => setDrafts((all) => ({ ...all, [id]: { ...(all[id] ?? {}), ...patch } }))

      const save = async (provider) => {
        const draft = draftOf(provider)
        setSaving(provider.id); setError(null)
        try {
          await api('/keys', { method: 'POST', body: JSON.stringify({ id: provider.id, baseUrl: draft.baseUrl, model: draft.model, key: draft.key }) })
          setDrafts((all) => ({ ...all, [provider.id]: { key: '' } }))
          onSaved()
        } catch (e) { setError(e.message) } finally { setSaving(null) }
      }

      const addCustom = async () => {
        setSaving('custom'); setError(null)
        try {
          await api('/keys/custom', { method: 'POST', body: JSON.stringify(form) })
          setForm({ label: '', baseUrl: '', model: '', key: '' })
          setAdding(false)
          onSaved()
        } catch (e) { setError(e.message) } finally { setSaving(null) }
      }

      return h('div', null,
        h('div', { className: 'dshm-shield' }, h(ShieldIcon),
          h('span', null, t('key.shield'))),
        h('div', { className: 'dshm-keys' },
          providers.map((provider) => {
            if (provider.desktop) {
              const cli = provider.id === 'doubao-cli'
              const chosen = provider.id === selected
              return h('div', { className: 'dshm-krow', key: provider.id },
                h('div', { className: 'dshm-service' },
                  h('div', null, h('b', null, modelLabel(provider)),
                    h('p', null, t(cli ? (provider.configured ? 'cli.account' : 'cli.setup') : 'local.setup'))),
                  provider.configured
                    ? h('button', { className: 'dshm-pill dshm-line', 'aria-pressed': chosen, onClick: () => choose(provider) },
                        chosen && icon('check', 14), t(chosen ? 'chosen' : 'choose'))
                    : h('button', { className: 'dshm-pill dshm-line', onClick: onSaved }, t('refresh'))),
                cli && !provider.configured && h('pre', { className: 'dshm-install' }, 'npm install -g @bytedance/doubao-cli\ndoubao login'))
            }
            const draft = draftOf(provider)
            return h('div', { key: provider.id, className: 'dshm-krow', 'data-off': String(!provider.configured) },
              h('div', { className: 'kh' },
                h('b', null, provider.label),
                h('span', null, provider.keyless === true
                  ? t('key.keyless')
                  : provider.configured ? t('key.configured', { hint: provider.keyHint ?? '' }).trim() : t('key.missing'))),
              h('div', { className: provider.custom ? 'kf' : 'kf full' },
                provider.custom && h('div', null, h('label', { className: 'dshm-lab' }, t('label.baseUrl')),
                  h('input', { className: 'dshm-input', value: draft.baseUrl, onChange: (e) => edit(provider.id, { baseUrl: e.target.value }) })),
                h('div', null, h('label', { className: 'dshm-lab' }, t('label.model')),
                  h('input', { className: 'dshm-input', value: draft.model, onChange: (e) => edit(provider.id, { model: e.target.value }) }))),
              provider.keyless && !provider.custom
                ? h('div', { className: 'dshm-lab' }, t('legacy'))
                : h('div', null, h('label', { className: 'dshm-lab' }, provider.keyless ? t('key.optional') : provider.configured ? t('key.keep') : t('key.label')),
                    h('div', { className: 'dshm-keywrap' },
                      h('input', { className: 'dshm-input', type: reveal[provider.id] === true ? 'text' : 'password', placeholder: provider.keyHint ? '••••••••' : t('key.placeholder'), value: draft.key, onChange: (e) => edit(provider.id, { key: e.target.value }) }),
                      h('button', { className: 'dshm-eye', type: 'button', title: reveal[provider.id] === true ? t('key.hide') : t('key.show'), onClick: () => toggleReveal(provider.id) },
                        h(EyeIcon, { open: reveal[provider.id] === true })))),
              h('div', { className: 'dshm-kfoot' },
                provider.docs
                  ? h('a', { href: provider.docs, target: '_blank', rel: 'noreferrer' }, provider.keyless === true ? t('docs.site') : t('docs.get'))
                  : h('span', null, ''),
                h('button', { className: 'dshm-save', disabled: saving === provider.id, onClick: () => save(provider) },
                  saving === provider.id ? t('saving') : t('save'))))
          }),
          adding
            ? h('div', { className: 'dshm-krow' },
                h('div', { className: 'kh' }, h('b', null, t('custom.title')), h('span', null, t('custom.compat'))),
                h('div', { className: 'kf' },
                  h('div', null, h('label', { className: 'dshm-lab' }, t('label.name')),
                    h('input', { className: 'dshm-input', placeholder: t('custom.namePlaceholder'), value: form.label, onChange: (e) => setForm({ ...form, label: e.target.value }) })),
                  h('div', null, h('label', { className: 'dshm-lab' }, t('label.model')),
                    h('input', { className: 'dshm-input', placeholder: t('custom.modelPlaceholder'), value: form.model, onChange: (e) => setForm({ ...form, model: e.target.value }) }))),
                h('div', null, h('label', { className: 'dshm-lab' }, t('label.baseUrl')),
                  h('input', { className: 'dshm-input', placeholder: 'https://api.example.com/v1', value: form.baseUrl, onChange: (e) => setForm({ ...form, baseUrl: e.target.value }) })),
                h('div', null, h('label', { className: 'dshm-lab' }, t('key.optional')),
                  h('div', { className: 'dshm-keywrap' },
                    h('input', { className: 'dshm-input', type: reveal.custom === true ? 'text' : 'password', placeholder: t('key.optionalPlaceholder'), value: form.key, onChange: (e) => setForm({ ...form, key: e.target.value }) }),
                    h('button', { className: 'dshm-eye', type: 'button', title: reveal.custom === true ? t('key.hide') : t('key.show'), onClick: () => toggleReveal('custom') },
                      h(EyeIcon, { open: reveal.custom === true })))),
                h('div', { className: 'dshm-kfoot' },
                  h('a', { href: '#', onClick: (e) => { e.preventDefault(); setAdding(false) } }, t('cancel')),
                  h('button', { className: 'dshm-save', disabled: saving === 'custom', onClick: addCustom },
                    saving === 'custom' ? t('saving') : t('add'))))
            : h('button', { className: 'dshm-addrow', onClick: () => setAdding(true) }, t('custom.add'))),
        error !== null ? h('div', { className: 'dshm-err' }, error) : null)
    }

    // Keep a submitted job alive when the host temporarily unmounts the page.
    let studio = { works: loadWorks(), draft: '', pending: null, failure: null }
    const listeners = new Set()
    const subscribe = (notify) => { listeners.add(notify); return () => listeners.delete(notify) }
    function update(patch) {
      studio = { ...studio, ...patch }
      if (patch.works) saveWorks(patch.works)
      for (const notify of listeners) notify()
    }
    function addWork(file, fields) {
      if (!file) throw new Error(t('missing'))
      const work = {
        ...fields, file, id: String(Date.now()) + '-' + file.split(/[\\/]/).pop(), at: Date.now(),
        src: '/media/file?p=' + encodeURIComponent(file),
      }
      update({ works: [work, ...studio.works].slice(0, 60) })
    }
    async function submit(job) {
      if (studio.pending) return
      update({ pending: job, failure: null, draft: studio.draft === job.prompt ? '' : studio.draft })
      try {
        const { prompt, size, providerId, modelId } = job
        const result = await api('/generate', {
          method: 'POST', headers: { 'content-type': 'application/json', 'x-dsh-media-action': 'generate' },
          body: JSON.stringify({ prompt, size, provider: providerId, model: modelId, ratio: job.ratioId }),
        })
        addWork(result.file, { ...job, title: titleOf(prompt), model: result.model || job.model, size: result.size ?? size })
      } catch (error) {
        update({ failure: { message: error.message, job }, draft: studio.draft || job.prompt })
      } finally { update({ pending: null }) }
    }

    function MediaPage() {
      useLocale()
      const { works, draft, pending, failure } = React.useSyncExternalStore(subscribe, () => studio)
      const [tab, setTab] = React.useState(works.length || pending || failure ? 'works' : 'ideas')
      const [settings, setSettings] = React.useState(false)
      const [status, setStatus] = React.useState(null)
      const [offline, setOffline] = React.useState(false)
      const [selected, select] = React.useState('')
      const [incoming, setIncoming] = React.useState(null)
      const [warning, warn] = React.useState('')
      const [pick, setPick] = React.useState(readPick)
      const scroll = React.useRef(null)
      const input = React.useRef(null)
      const chooser = React.useRef(null)
      const dock = React.useRef(null)
      const refresh = React.useCallback(() => {
        setOffline(false)
        api('/status').then(setStatus).catch(() => { setOffline(true); setStatus(null) })
      }, [])
      React.useEffect(refresh, [refresh])
      React.useEffect(() => {
        try { localStorage.setItem(PICK_KEY, JSON.stringify(pick)) } catch { /* Optional in private mode. */ }
      }, [pick])
      React.useEffect(() => {
        if (!incoming) return
        return () => URL.revokeObjectURL(incoming.src)
      }, [incoming])
      React.useLayoutEffect(() => {
        if (settings) return
        const field = input.current
        const footer = dock.current
        const resize = () => {
          field.style.height = 'auto'
          field.style.height = field.scrollHeight + 'px'
          if (scroll.current) scroll.current.style.paddingBottom = footer.offsetHeight + 'px'
        }
        resize()
        const observer = new ResizeObserver(resize)
        observer.observe(footer)
        return () => observer.disconnect()
      }, [draft, settings])
      React.useLayoutEffect(() => {
        scroll.current.scrollTop = 0
        if (settings) scroll.current.style.paddingBottom = ''
      }, [tab, settings])

      const providers = (status?.providers || []).filter((p) => p.role?.startsWith('生图'))
      const active = providers.find((p) => p.configured && p.id === pick.providerId)
      const models = active ? modelsOf(active) : []
      const model = pick.modelId ? models.find((m) => m.id === pick.modelId) : models[0]
      const choose = (providerId, modelId) => {
        warn('')
        update({ failure: null })
        setPick({ ...pick, providerId, modelId })
      }
      const ratio = RATIOS.find((r) => r.id === pick.ratio) || RATIOS[3]
      const tier = TIERS.find(([id, edge]) => id === pick.tier && edge <= model?.maxEdge)?.[0] || '1K'
      const size = active?.id === 'doubao-cli' || active?.fixedSize ? '' : sizeOf(ratio, tier, model?.maxEdge)
      const blocked = !model || !!pending
      const ideas = tab === 'ideas'
      const items = ideas ? IDEAS.map(([id, zh, en, promptZh, promptEn]) => ({
        id, idea: true, model: 'Kolors', title: englishNow() ? en : zh,
        prompt: englishNow() ? promptEn : promptZh, src: '/media/example?id=' + id,
      })) : works
      const index = items.findIndex((entry) => entry.id === selected)
      const item = incoming || items[index]
      const close = () => { select(''); setIncoming(null) }
      const reuse = (work) => {
        close()
        if (work.providerId) {
          const available = providers.some((p) => p.id === work.providerId && p.configured && modelsOf(p).some((m) => m.id === work.modelId))
          if (!available) warn(t('model.changed'))
          setPick({ providerId: work.providerId, modelId: work.modelId, ratio: work.ratioId, tier: work.tier })
        }
        update({ draft: work.prompt, failure: null })
        requestAnimationFrame(() => input.current?.focus())
      }
      const remove = async () => {
        if (item.file) await api('/delete', { method: 'POST', body: JSON.stringify({ file: item.file }) })
        update({ works: studio.works.filter((work) => work.id !== item.id) })
      }
      const showWorks = () => { setTab('works'); scroll.current.scrollTop = 0 }
      const generate = () => {
        if (blocked || !draft.trim()) return
        warn('')
        showWorks()
        submit({ prompt: draft, size, model: model.label, providerId: active.id, modelId: model.id, ratioId: ratio.id, tier })
      }
      const openFile = async (e) => {
        const file = e.target.files[0]
        e.target.value = ''
        if (!file) return
        warn('')
        try {
          if (file.size > 20 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error()
          const bitmap = await createImageBitmap(file)
          const size = bitmap.width + 'x' + bitmap.height
          bitmap.close()
          setIncoming({ title: file.name, size, imported: true, blob: file, src: URL.createObjectURL(file) })
        } catch { warn(t('import.invalid')) }
      }
      const saveImport = async (prompt) => {
        const { blob, title, size } = incoming
        const { file } = await api('/import', { method: 'POST', headers: { 'content-type': blob.type }, body: blob })
        addWork(file, { title: prompt ? titleOf(prompt) : title, size, prompt, imported: true })
        showWorks()
      }
      const statusText = offline ? t('state.offline') : t('state.reading')
      const head = h('div', { className: 'dshm-head' },
        settings && iconButton('left', t('title'), () => setSettings(false)),
        h('h1', null, t(settings ? 'tab.keys' : 'title')),
        offline ? h('button', { className: 'dshm-pill', onClick: refresh }, statusText, t('retry'))
          : !status && h('small', null, statusText),
        !settings && h('button', { className: 'dshm-pill dshm-line', onClick: () => setSettings(true), 'aria-label': t('tab.keys'), title: t('tab.keys') },
          icon('tune', 16), h('span', null, t('tab.keys'))))
      const tabs = h('div', { className: 'dshm-tabs' }, ['ideas', 'works'].map((id) =>
        h('button', { key: id, className: 'dshm-pill', 'aria-pressed': id === tab, onClick: () => setTab(id) },
          t('tab.' + id), id === 'works' && (pending ? h('span', { className: 'dshm-spinner', 'aria-label': t('generate.running') })
            : works.length > 0 && h('span', { className: 'dshm-count' }, works.length)))))
      const grid = !items.length && !pending
        ? h('div', { className: 'dshm-empty' }, icon('frame', 34),
            h('strong', null, t('empty.works')), t('empty.works.body'),
            h('button', { className: 'dshm-pill dshm-line', onClick: () => setTab('ideas') }, t('browse')))
        : h('div', { className: 'dshm-grid', 'data-ideas': ideas },
            !ideas && pending && h('div', { className: 'dshm-tile dshm-pending', role: 'status' },
              h('span', { className: 'dshm-spinner' }), t('generate.running'), h('small', null, modelLabel({ label: pending.model }))),
            items.map((entry) => h(Tile, { key: entry.id, item: entry, onOpen: () => select(entry.id), onReuse: () => reuse(entry) })))
      const sendLabel = pending ? t('generate.running') : t('generate')
      const composer = h('div', { className: 'dshm-dock', ref: dock },
        h('div', { className: 'dshm-box' },
          (warning || failure) && h('div', { className: 'dshm-alert', role: 'alert' },
            h('span', null, warning || t('error.title') + ' ' + failure.message),
            !warning && failure && h('button', {
              disabled: blocked, title: failure.job.prompt,
              onClick: () => { showWorks(); submit(failure.job) },
            }, t('retry')),
            iconButton('close', t('zoom.close'), () => warning ? warn('') : update({ failure: null }))),
          h('div', { className: 'dshm-bar' },
            h('input', { type: 'file', ref: chooser, hidden: true, accept: 'image/png,image/jpeg,image/webp', onChange: openFile }),
            iconButton('plus', t('import'), () => chooser.current.click()),
            h('textarea', {
              className: 'dshm-field', ref: input, rows: 1, value: draft, placeholder: t('placeholder.prompt'),
              'aria-label': t('placeholder.prompt'), onChange: (e) => update({ draft: e.target.value }),
              onKeyDown: (e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); generate() }
              },
            }),
            h(Controls, {
              providers, active, model, ratio, tier, size, loading: !status && !offline,
              onModel: choose,
              setRatio: (r) => setPick({ ...pick, ratio: r.id }), setTier: (tier) => setPick({ ...pick, tier }),
              settings: () => setSettings(true),
            }),
            h('button', {
              className: 'dshm-send', disabled: blocked || !draft.trim(), title: sendLabel + ' · ⌘ / Ctrl + Enter',
              'aria-label': sendLabel, onClick: generate,
            }, pending ? h('span', { className: 'dshm-spinner' }) : icon('send', 21)))))
      return h('div', { className: 'dshm-page' },
        h('div', { ref: scroll, className: 'dshm-scroll' },
          h('div', { className: settings ? 'dshm-settings' : 'dshm-inner' }, head,
            settings ? h(KeysTab, {
              status, onSaved: refresh, selected: active?.id,
              choose: (provider) => { choose(provider.id, provider.model); setSettings(false) },
            }) : h(React.Fragment, null, tabs, grid))),
        !settings && composer,
        item && h(Viewer, {
          key: item.id || 'import', item, count: items.length, index, close, remove, saveImport, reuse: () => reuse(item),
          move: (delta) => select(items[(index + delta + items.length) % items.length].id),
        }))
    }

    function apply(ctx) {
      ensureStyles()
      if (ctx.locale !== undefined) {
        localeCtx = ctx.locale
        ctx.effect(() => ctx.locale.register(NS, COPY), 'dsh-media-skills: dictionaries')
        t = ctx.locale.bind(NS)
      }
      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 20,
        // A function keeps the row label in step with the language switch.
        label: () => t('panel'),
        locale: NS,
      }, PanelIcon))
      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
      }, MediaPage))
    }

    exports.name = 'dsh-media-skills'
    exports.apply = apply
    exports.inject = ['slots', 'locale']
    return module.exports
  },
})
