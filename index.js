/**
 * DeepSeek Harness v0.1.6+ runtime bundle for media skills.
 *
 * Runtime-verified against desktop 0.2.0-rc.2; the same contract was
 * source-checked against upstream tag dsh-v0.2.1-alpha.2.
 *
 * The bundle contributes two skills:
 * - `vision-review`: read images and inspect screenshots/visual design;
 * - `media-tools`: generate illustrations and other image assets.
 *
 * Skill metadata is read directly from each skill's own `SKILL.md`, so the
 * provider and the filesystem catalog cannot describe the same skill with
 * different copy. The plugin does not mutate model/settings configuration:
 * DSH's model and plugin managers own provider setup, enabling, disabling and
 * runtime unloading. API keys remain in the user's environment or credential
 * files and are never bundled.
 *
 * @module dsh-media-skills
 */

import { createReadStream, mkdirSync, readFileSync, rmSync, statSync, writeFileSync, chmodSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { desktopProviders, desktopRequest, desktopGenerate, IMAGE_LIMIT } from './desktop.js'

const PROVIDER_NAME = 'dsh-media-skills'
const SKILL_NAMES = ['vision-review', 'media-tools']

function skillPath(name, ...parts) {
  return fileURLToPath(new URL(`./skills/${name}/${parts.join('/')}`, import.meta.url))
}

function frontmatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) throw new Error('skill is missing YAML frontmatter')

  const text = match[1]
  const name = /^name:\s*(.+?)\s*$/m.exec(text)?.[1]
  const quotedDescription = /^description:\s*"([^"]*)"\s*$/m.exec(text)?.[1]
  const plainDescription = /^description:\s*(?!["'])(.+?)\s*$/m.exec(text)?.[1]
  const description = quotedDescription ?? plainDescription

  if (!name || !description) {
    throw new Error('skill frontmatter must include name and a single-line description')
  }
  return { name, description, bodyStart: match[0].length }
}

function createProvider() {
  const candidates = SKILL_NAMES.map((name) => {
    const directory = skillPath(name)
    const body = join(directory, 'SKILL.md')
    const metadata = frontmatter(readFileSync(body, 'utf8'))
    if (metadata.name !== name) throw new Error(`${body} declares ${metadata.name}, expected ${name}`)
    return {
      path: body,
      name,
      description: metadata.description,
      invocation: { modelInvocable: true, userInvocable: true },
      provider: PROVIDER_NAME,
      source: 'bundled',
      resourceBase: { kind: 'directory', path: directory },
      rank: 600,
      locator: { body, bodyStart: metadata.bodyStart },
    }
  })

  return {
    name: PROVIDER_NAME,
    list: (_options) => Promise.resolve(candidates),
    async get(candidate, options = {}) {
      const selected = candidates.find((item) => (
        item.name === candidate?.name && item.provider === candidate?.provider
      ))
      if (!selected) return undefined
      const { rank: _rank, locator, ...summary } = selected
      const raw = await readFile(locator.body, { encoding: 'utf8', signal: options.signal })
      return { ...summary, content: raw.slice(locator.bodyStart).trim() }
    },
  }
}

/** Cordis plugin name. */
export const name = PROVIDER_NAME
/** Service required by the bundled provider. */
export const inject = ['skills']

/**
 * Register bundled skills.
 *
 * The registration is tied to this plugin's fiber by DSH; toggling or
 * uninstalling the bundle removes the provider without extra global state.
 */
export function apply(ctx) {
  ctx.skills.registerProvider(createProvider)
  // Optional: only compositions with a web server get the media routes, so the
  // headless CLI keeps loading this bundle with skills alone. `inject` is
  // absent on the bare harness the package's own checks use.
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => {
      const handler = createMediaHandler({
        workspaceRoot: () => webCtx.get('workspace')?.root ?? process.cwd(),
      })
      const unregister = webCtx.webServer.register({
        kind: 'prefix',
        path: MEDIA_PREFIX,
        handler,
      })
      return () => unregister()
    }, 'dsh-media-skills: /media routes')
  })
}

/** Route prefix owned by this bundle; never overlaps the kernel's `/api`. */
const MEDIA_PREFIX = '/media'

/** Providers the bundled skills know how to drive. */
const PROVIDERS = [
  {
    id: 'sensenova', label: 'SenseNova', env: 'SENSENOVA_API_KEY', role: '生图 · 主用',
    baseUrl: 'https://token.sensenova.ai/v1', model: 'sensenova-u1-fast',
    docs: 'https://platform.sensenova.cn',
    models: [
      { id: 'sensenova-u1-fast', label: 'SenseNova U1 Fast', desc: '商汤，出图快，中英文提示都行', descEn: 'SenseNova, fast, handles Chinese and English prompts', maxEdge: 4096 },
    ],
  },
  {
    id: 'siliconflow', label: 'SiliconFlow', env: 'SILICONFLOW_API_KEY', role: '生图 · 备用',
    baseUrl: 'https://api.siliconflow.cn/v1', model: 'Kwai-Kolors/Kolors',
    docs: 'https://cloud.siliconflow.cn',
    models: [
      { id: 'Kwai-Kolors/Kolors', label: 'Kolors', desc: '快手可图，中文语义准', descEn: 'Kuaishou, strong on Chinese prompts', maxEdge: 1024 },
      { id: 'Qwen/Qwen-Image', label: 'Qwen-Image', desc: '通义，画面里的文字写得好', descEn: 'Qwen, gets text inside the image right', maxEdge: 1024 },
      { id: 'Tongyi-MAI/Z-Image-Turbo', label: 'Z-Image Turbo', desc: '通义，出图快', descEn: 'Qwen, fast', maxEdge: 1024 },
      { id: 'Tongyi-MAI/Z-Image', label: 'Z-Image', desc: '通义，画质更细', descEn: 'Qwen, finer detail', maxEdge: 1024 },
    ],
  },
  {
    id: 'pollinations', label: 'Pollinations', env: '', role: '生图 · 旧接口',
    baseUrl: 'https://image.pollinations.ai/prompt', model: 'flux',
    docs: 'https://pollinations.ai', keyless: true,
    models: [
      { id: 'flux', label: 'Flux', desc: '旧接口，可能只能读取缓存', descEn: 'Legacy endpoint, may only serve cached images', maxEdge: 768 },
    ],
  },
  {
    id: 'gemini', label: 'Gemini', env: 'GEMINI_API_KEY', role: '识图 · 可选',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-2.0-flash',
    docs: 'https://aistudio.google.com/apikey',
    models: [],
  },
]

/** Parse `KEY=value` lines out of one secrets file; missing files read as empty. */
function readSecretFile(file) {
  try {
    const out = {}
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim())
      if (match !== null) out[match[1]] = match[2].trim()
    }
    return out
  } catch {
    return {}
  }
}

/** The secrets the skills themselves read, in the same precedence order. */
function secretsOf() {
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  return {
    ...readSecretFile(join(homedir(), '.codex', 'secrets', 'media-tools.env')),
    ...readSecretFile(join(home, 'secrets', 'media-tools.env')),
  }
}

/** Where the panel keeps its own provider overrides (base URL, model, custom rows). */
function settingsPath() {
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  return join(home, 'media-desk.json')
}

/** Read the panel's overrides; a missing or broken file reads as empty. */
export function readSettings() {
  try {
    const parsed = JSON.parse(readFileSync(settingsPath(), 'utf8'))
    return parsed !== null && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

/** Merge-persist the panel's overrides. */
function writeSettings(next) {
  const file = settingsPath()
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 })
  try { chmodSync(file, 0o600) } catch { /* best effort on odd filesystems */ }
}

/** Write one `<ENV>=<value>` line into the media-tools secrets file, keeping the rest. */
function writeSecret(env, value) {
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  const file = join(home, 'secrets', 'media-tools.env')
  mkdirSync(dirname(file), { recursive: true })
  let lines = []
  try { lines = readFileSync(file, 'utf8').split(/\r?\n/) } catch { lines = [] }
  const kept = lines.filter((line) => line.trim() !== '' && !line.startsWith(`${env}=`))
  if (value !== '') kept.push(`${env}=${value}`)
  writeFileSync(file, `${kept.join('\n')}\n`, { mode: 0o600 })
  try { chmodSync(file, 0o600) } catch { /* best effort */ }
}

/** Mask a key for display: keep the last four characters only. */
function maskKey(key) {
  if (typeof key !== 'string' || key === '') return ''
  return key.length <= 4 ? '••••' : `••••${key.slice(-4)}`
}

/** Keep a model typed into the key page selectable even when it is not in our list. */
function withOverrideModel(models, override) {
  const id = typeof override === 'string' ? override.trim() : ''
  if (id === '' || models.some((model) => model.id === id)) return models
  return [{ id, label: id, desc: '自定义模型', descEn: 'Custom model', maxEdge: 4096 }, ...models]
}

/** Image settings and model choices. Secrets never enter the client. */
export function mediaStatus() {
  const secrets = secretsOf()
  const settings = readSettings()
  const overrides = settings.providers ?? {}
  const providers = PROVIDERS.map((provider) => {
    const override = overrides[provider.id] ?? {}
    const key = process.env[provider.env] ?? secrets[provider.env] ?? ''
    return {
      id: provider.id,
      label: provider.label,
      role: provider.role,
      baseUrl: override.baseUrl ?? provider.baseUrl,
      model: override.model ?? provider.model,
      docs: provider.docs,
      models: withOverrideModel(
        (provider.models ?? []).map((model) => ({
          id: model.id,
          label: model.label,
          desc: model.desc,
          descEn: model.descEn ?? model.desc,
          maxEdge: model.maxEdge ?? 1024,
        })),
        override.model,
      ),
      configured: provider.keyless === true || key !== '',
      keyless: provider.keyless === true,
      keyHint: maskKey(key),
      custom: false,
    }
  })
  for (const custom of Array.isArray(settings.custom) ? settings.custom : []) {
    providers.push({
      id: custom.id, label: custom.label, role: '生图 · 自定义',
      baseUrl: custom.baseUrl, model: custom.model, docs: custom.docs ?? '',
      fixedSize: /^https:\/\/api\.cloudflare\.com\/client\/v4\/accounts\/[^/]+\/ai\/run\//.test(custom.baseUrl),
      models: custom.model === undefined || custom.model === ''
        ? []
        : [{ id: custom.model, label: custom.model, desc: '自定义提供方', maxEdge: 4096 }],
      configured: true, keyless: custom.key === undefined || custom.key === '',
      keyHint: maskKey(custom.key ?? ''), custom: true,
    })
  }
  return {
    ok: true,
    version: JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version,
    providers: [...desktopProviders(), ...providers],
  }
}

/** Apply one provider edit: preset keys go to the env file, custom rows to the panel file. */
export function saveProvider(input) {
  const id = String(input?.id ?? '')
  if (id === '') throw new Error('缺少提供方标识。')
  const preset = PROVIDERS.find((provider) => provider.id === id)
  const settings = readSettings()
  const providers = settings.providers ?? {}
  const baseUrl = String(input?.baseUrl ?? '').trim()
  const model = String(input?.model ?? '').trim()
  const key = typeof input?.key === 'string' ? input.key.trim() : ''
  if (/[\r\n\0]/.test(key)) throw new Error('Key 格式无效。')

  if (preset !== undefined) {
    providers[id] = { ...(providers[id] ?? {}) }
    if (baseUrl !== '' && baseUrl !== preset.baseUrl) providers[id].baseUrl = baseUrl
    else delete providers[id].baseUrl
    if (model !== '' && model !== preset.model) providers[id].model = model
    else delete providers[id].model
    settings.providers = providers
    writeSettings(settings)
    if (key !== '' && preset.env !== '') writeSecret(preset.env, key)
    return { ok: true }
  }

  const custom = Array.isArray(settings.custom) ? settings.custom : []
  const index = custom.findIndex((row) => row.id === id)
  if (index === -1) throw new Error('找不到这个自定义提供方。')
  if (baseUrl && baseUrl !== custom[index].baseUrl && custom[index].key && !key) {
    throw new Error('更换地址时请重新填写 Key，避免把旧 Key 发送到新地址。')
  }
  validateEndpoint(baseUrl || custom[index].baseUrl, key || custom[index].key)
  custom[index] = {
    ...custom[index],
    baseUrl: baseUrl === '' ? custom[index].baseUrl : baseUrl,
    model: model === '' ? custom[index].model : model,
    ...(key === '' ? {} : { key }),
  }
  settings.custom = custom
  writeSettings(settings)
  return { ok: true }
}

function validateEndpoint(value, key) {
  let url
  try { url = new URL(value) } catch { throw new Error('请填写完整的服务地址。') }
  const local = ['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname)
  if (url.username || url.password || !['http:', 'https:'].includes(url.protocol) ||
      (key && !local && url.protocol !== 'https:')) {
    throw new Error('请使用不含登录信息的地址，远程 Key 仅可通过 HTTPS 发送。')
  }
}

/** Add a custom OpenAI-compatible provider row. */
export function addCustomProvider(input) {
  const label = String(input?.label ?? '').trim()
  const baseUrl = String(input?.baseUrl ?? '').trim()
  if (label === '' || baseUrl === '') throw new Error('名称和地址都要填。')
  validateEndpoint(baseUrl, input?.key)
  const settings = readSettings()
  const custom = Array.isArray(settings.custom) ? settings.custom : []
  const id = `custom-${Date.now()}`
  custom.push({
    id, label, baseUrl,
    model: String(input?.model ?? '').trim(),
    key: typeof input?.key === 'string' ? input.key.trim() : '',
  })
  settings.custom = custom
  writeSettings(settings)
  return { ok: true, id }
}

/** Reject cross-site callers: the panel is same-origin, a web page is not. */
export function originAllowed(req) {
  const host = req.headers.host
  if (typeof host !== 'string' || host === '') return false
  const origin = req.headers.origin ?? req.headers.referer
  if (origin === undefined) return true
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

/** Resolve one provider id into the env generate.py needs; throws a readable reason. */
export function resolveProvider(id, model) {
  const settings = readSettings()
  const status = mediaStatus()
  const candidates = status.providers.filter((provider) => !provider.desktop && provider.role.startsWith('生图'))
  const wanted = candidates.find((provider) => provider.id === id)
  if (id && !wanted) throw new Error('所选生图服务不可用，请重新选择。')
  const target = wanted ?? candidates.find((provider) => provider.configured)
  if (target === undefined) throw new Error('请先在「生图设置」中选择可用服务。')
  if (!target.configured) throw new Error(`${target.label} 还没配置 Key。`)
  const models = Array.isArray(target.models) ? target.models : []
  const picked = models.find((item) => item.id === model) ?? models.find((item) => item.id === target.model) ?? null
  const chosen = picked?.id ?? target.model
  const modelLabel = picked?.label ?? target.label
  if (target.keyless === true && target.custom !== true) {
    // Keyless presets (Pollinations) take their own URL shape and never send a key.
    return {
      label: target.label,
      model: chosen,
      modelLabel,
      env: { MEDIA_API_URL: target.baseUrl, MEDIA_MODEL: chosen },
    }
  }
  if (target.custom) {
    const row = (Array.isArray(settings.custom) ? settings.custom : []).find((item) => item.id === target.id)
    if (row === undefined) throw new Error(`${target.label} 还没配置地址。`)
    const key = row.key === undefined ? '' : String(row.key).trim()
    validateEndpoint(row.baseUrl, key)
    return {
      label: target.label,
      model: chosen,
      modelLabel,
      env: {
        MEDIA_API_URL: joinEndpoint(row.baseUrl),
        ...(key === '' ? {} : { MEDIA_API_KEY: key }),
        MEDIA_MODEL: chosen,
      },
    }
  }
  return { label: target.label, model: chosen, modelLabel, env: { MEDIA_PROVIDER: target.id, MEDIA_MODEL: chosen } }
}

/** Append the images path unless the user already pasted a full endpoint. */
export function joinEndpoint(baseUrl) {
  const trimmed = String(baseUrl ?? '').trim().replace(/\/+$/, '')
  if (trimmed === '') return ''
  if (/^https:\/\/api\.cloudflare\.com\/client\/v4\/accounts\/[^/]+\/ai\/run\//.test(trimmed)) return trimmed
  if (/\/images\/generations$/.test(trimmed)) return trimmed
  return `${trimmed}/images/generations`
}

/** Run the same `generate.py` the media-tools skill runs — one implementation. */
export function runGenerate({ prompt, size, out, env = {}, timeoutMs = 180_000 }) {
  const script = fileURLToPath(new URL('./skills/media-tools/scripts/generate.py', import.meta.url))
  return new Promise((resolve) => {
    let stderr = ''
    // Ambient overrides must not redirect a selected provider or attach an
    // unrelated credential to a keyless endpoint.
    const childEnv = { ...process.env }
    for (const key of ['MEDIA_API_KEY', 'MEDIA_API_URL', 'MEDIA_MODEL', 'MEDIA_PROVIDER']) delete childEnv[key]
    const child = spawn('python3', [script, prompt, out, size], { cwd: dirname(script), env: { ...childEnv, ...env } })
    const timer = setTimeout(() => child.kill('SIGTERM'), timeoutMs)
    child.stderr.on('data', (chunk) => { stderr += String(chunk) })
    child.on('error', (error) => { clearTimeout(timer); resolve({ ok: false, message: error.message }) })
    child.on('close', (code) => {
      clearTimeout(timer)
      if (code === 0) { resolve({ ok: true, file: out }); return }
      resolve({ ok: false, message: explainFailure(stderr, code) })
    })
  })
}

/** Turn a python traceback into one readable sentence for the panel. */
export function explainFailure(stderr, code) {
  const text = String(stderr ?? '')
  const http = /HTTP Error (\d{3})/.exec(text)
  if (http !== null) {
    const status = Number(http[1])
    const known = {
      401: '密钥无效或已过期（401）',
      402: '账户余额不足（402）',
      403: '没有权限，检查密钥是否开通了该模型（403）',
      404: '模型或地址不对（404），检查「地址」和模型名',
      429: '请求太频繁，稍等再试（429）',
      500: '服务端错误（500），稍后再试',
      503: '服务暂时不可用（503）',
    }
    return known[status] ?? `请求失败（${status}）`
  }
  if (/Connection refused|timed out|URLError|getaddrinfo/i.test(text)) return '连不上这个地址，检查网络或 Base URL。'
  const last = text.trim().split(/\r?\n/).filter((line) => line.trim() !== '').pop()
  return last === undefined ? `生成失败（退出码 ${code}）` : last.slice(0, 200)
}

const EXAMPLES = new Set(['cat-astronaut', 'cozy-room', 'cyberpunk', 'fox-forest', 'ink-landscape', 'laptop-poster'])
const IMAGE_TYPES = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }

// The client decodes the image before import. Don't trust its filename, MIME
// type or a caller-supplied path. Keep the original bytes, including metadata.
function imageExtension(data) {
  if (data.length < 24) return null
  if (data.readBigUInt64BE(0) === 0x89504e470d0a1a0an && data.toString('latin1', 12, 16) === 'IHDR'
    && data.subarray(-8, -4).toString('latin1') === 'IEND') return 'png'
  if (data.readUIntBE(0, 3) === 0xffd8ff && data.readUInt16BE(data.length - 2) === 0xffd9) return 'jpg'
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.readUInt32LE(4) === data.length - 8
    && data.toString('latin1', 8, 15) === 'WEBPVP8') return 'webp'
  return null
}

async function importImage(req, res, root) {
  const reply = (status, body) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(body))
  }
  const tooLarge = () => reply(413, { ok: false, message: 'Image exceeds 20 MiB' })
  if (Number(req.headers['content-length']) > IMAGE_LIMIT) return tooLarge()
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > IMAGE_LIMIT) return tooLarge()
    chunks.push(chunk)
  }
  const data = Buffer.concat(chunks)
  const ext = imageExtension(data)
  if (!ext || req.headers['content-type'] !== IMAGE_TYPES[ext]) {
    return reply(415, { ok: false, message: 'Expected a PNG, JPEG or WebP image' })
  }
  try {
    reply(200, { ok: true, file: saveImage(root, data) })
  } catch {
    return reply(500, { ok: false, message: 'Could not save the image' })
  }
}

function saveImage(root, data) {
  const ext = imageExtension(data)
  if (!ext || data.length > IMAGE_LIMIT) throw new Error('返回的图片无效或超过 20 MB。')
  const dir = join(root, 'uploads', 'media')
  mkdirSync(dir, { recursive: true })
  const file = join(dir, `${randomUUID()}.${ext}`)
  writeFileSync(file, data, { flag: 'wx', mode: 0o600 })
  return file
}

/** The `/media` prefix handler. */
export function createMediaHandler({ workspaceRoot } = {}) {
  const root = () => (typeof workspaceRoot === 'function' ? workspaceRoot() : process.cwd())
  return async function mediaHandler(req, res) {
    if (!originAllowed(req)) {
      res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, message: 'cross-site request refused' }))
      return
    }
    const url = new URL(req.url ?? '/', 'http://localhost')
    const route = url.pathname.slice(MEDIA_PREFIX.length) || '/'

    if (route === '/example' && req.method === 'GET' && EXAMPLES.has(url.searchParams.get('id'))) {
      try {
        const image = await readFile(new URL(`./examples/generated/${url.searchParams.get('id')}.jpg`, import.meta.url))
        res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=86400' })
        res.end(image)
      } catch {
        res.writeHead(404)
        res.end()
      }
      return
    }

    if (route === '/import' && req.method === 'POST') return importImage(req, res, root())

    if (route === '/status' && req.method === 'GET') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify(mediaStatus()))
      return
    }

    if ((route === '/keys' || route === '/keys/custom') && req.method === 'POST') {
      let raw = ''
      for await (const chunk of req) raw += String(chunk)
      let payload = {}
      try { payload = JSON.parse(raw || '{}') } catch { payload = {} }
      try {
        const result = route === '/keys/custom' ? addCustomProvider(payload) : saveProvider(payload)
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ...result, status: mediaStatus() }))
      } catch (error) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, message: error.message }))
      }
      return
    }

    if (route === '/generate' && req.method === 'POST') {
      let length = 0
      const chunks = []
      for await (const chunk of req) {
        length += chunk.length
        if (length > 64 * 1024) {
          res.writeHead(413, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ ok: false, message: '提示词过长。' }))
          return
        }
        chunks.push(chunk)
      }
      const body = Buffer.concat(chunks).toString('utf8')
      let parsed = {}
      try { parsed = JSON.parse(body || '{}') } catch { parsed = {} }
      const prompt = String(parsed.prompt ?? '').trim()
      if (prompt === '') {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, message: '提示词不能为空。' }))
        return
      }
      const size = String(parsed.size ?? '1024x1024')
      if (parsed.provider === 'doubao-cli' || parsed.provider === 'sd-webui') {
        const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
        if (!desktopRequest(req)) {
          res.writeHead(403, headers)
          res.end(JSON.stringify({ ok: false, message: '请从本机 DSH 图像页发起请求。' }))
          return
        }
        const target = desktopProviders().find((p) => p.id === parsed.provider)
        const workspace = root()
        try {
          const data = await desktopGenerate({ provider: target.id, prompt, size, ratio: parsed.ratio ?? 'smart' })
          const file = saveImage(workspace, data)
          const actual = file.endsWith('.png') ? data.readUInt32BE(16) + 'x' + data.readUInt32BE(20) : ''
          res.writeHead(200, headers)
          res.end(JSON.stringify({ ok: true, file, model: target.label, size: actual }))
        } catch (error) {
          res.writeHead(502, headers)
          res.end(JSON.stringify({ ok: false, message: error.code ? '保存图片失败。' : error.message }))
        }
        return
      }
      let provider
      try {
        provider = resolveProvider(String(parsed.provider ?? ''), String(parsed.model ?? ''))
      } catch (error) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, message: error.message }))
        return
      }
      const dir = join(root(), 'uploads', 'media')
      mkdirSync(dir, { recursive: true })
      const out = join(dir, `${Date.now()}.png`)
      const result = await runGenerate({ prompt, size, out, env: provider.env })
      if (result.ok) result.model = provider.modelLabel ?? provider.label
      res.writeHead(result.ok ? 200 : 502, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(result))
      return
    }

    if (route === '/delete' && req.method === 'POST') {
      let body = ''
      for await (const chunk of req) body += String(chunk)
      let parsed = {}
      try { parsed = JSON.parse(body || '{}') } catch { parsed = {} }
      const base = resolve(join(root(), 'uploads', 'media'))
      const target = resolve(String(parsed.file ?? ''))
      // Same rule as /file: only files this plugin wrote may be removed, so a
      // crafted body cannot delete anything else on disk. Resolve first — a
      // string prefix test lets `media/../../elsewhere` walk out.
      if (target === '' || !target.startsWith(base + sep)) {
        res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, message: 'path outside the media directory' }))
        return
      }
      try {
        rmSync(target, { force: true })
      } catch (error) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, message: error.message }))
        return
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true }))
      return
    }

    if (route === '/file' && req.method === 'GET') {
      const raw = url.searchParams.get('p')
      const base = resolve(join(root(), 'uploads', 'media'))
      const target = raw === null ? '' : resolve(raw)
      // Only ever serve files this plugin wrote: resolved path must sit inside
      // the media directory, so a crafted `?p=` cannot read arbitrary files.
      if (target === '' || !target.startsWith(base + sep)) {
        res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, message: 'path outside the media directory' }))
        return
      }
      let size = 0
      try { size = statSync(target).size } catch {
        res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, message: 'file not found' }))
        return
      }
      const mime = target.endsWith('.jpg') ? IMAGE_TYPES.jpg : target.endsWith('.webp') ? IMAGE_TYPES.webp : IMAGE_TYPES.png
      res.writeHead(200, { 'content-type': mime, 'content-length': size, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' })
      createReadStream(target).pipe(res)
      return
    }

    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: false, message: 'not found' }))
  }
}
