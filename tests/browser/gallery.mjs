import { chromium } from 'playwright-core'
import { readFileSync, mkdtempSync, rmSync, copyFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createServer } from 'node:http'
import assert from 'node:assert/strict'
const tmp = mkdtempSync(join(tmpdir(), 'gallery-browser-'))
const app = process.cwd()
// Use disposable local storage and block all real generation and key changes.
const workspace = mkdtempSync(join(tmp, 'test-'))
process.env.DSH_HOME = workspace
process.env.HOME = workspace
for (const key of Object.keys(process.env)) if (key.endsWith('_API_KEY')) delete process.env[key]
process.env.SILICONFLOW_API_KEY = 'sample-test'
const { createMediaHandler } = await import(pathToFileURL(join(app, 'index.js')))
const handler = createMediaHandler({ workspaceRoot: () => workspace })
// Keep the import fixture in the test checkout so the panel can also run
// directly from an installed npm package without bundling test images.
const sample = fileURLToPath(new URL('../../examples/vision-test-card.png', import.meta.url))
const names = ['fox-forest', 'ink-landscape', 'cyberpunk', 'cozy-room', 'cat-astronaut', 'laptop-poster']
const works = names.map((key, i) => ({
  id: String(i),
  title: key,
  prompt: 'Test ' + i,
  model: 'Kolors',
  size: '1024x1024',
  src: '/media/example?id=' + key,
  at: 1700000000000,
}))
const server = createServer(async (req, res) => {
  let url = new URL(req.url, 'http://localhost')
  if (url.pathname === '/') {
    res.setHeader('Content-Type', 'text/html;charset=utf-8')
    res.end(`<!doctype html><link rel='icon' href='data:,'><style>body{margin:0;--dsh-frame-top-clearance:14px}#root{height:100dvh}body.dark{--dsw-alias-bg-base:#18191b;--dsw-alias-bg-elevated:#25262b;--dsw-alias-label-primary:#f7f7f9;--dsw-alias-label-secondary:#c0c4ca;--dsw-alias-bg-layer-2:#313338;--dsw-alias-border-l2:#ffffff22;--dsw-alias-label-tertiary:#aaa}</style><div id="root"></div>
    <script src="/react.js"></script><script src="/react-dom.js"></script>
    <script>
    const query=new URLSearchParams(location.search),locale=query.get('lang')||'zh'
    if(query.has('gallery'))localStorage.setItem('dsh-media-skills.works',JSON.stringify(${JSON.stringify(works)}))
    if(query.has('dark'))document.body.classList.add('dark')
    let labels,component
    const root=ReactDOM.createRoot(document.querySelector('#root'))
    window.toggle=(show)=>ReactDOM.flushSync(()=>root.render(show?React.createElement(component):null))
    window.__ModuleLoader__={load({factory}){factory(()=>React).apply({
      slots:{inject:(_,cb)=>cb(),register:(spec,view)=>{if(spec.name==='main')component=view}},
      effect:cb=>cb(),locale:{getSnapshot:()=>({active:locale}),subscribe:()=>()=>{},register:(_,obj)=>labels=obj,
      bind:()=> (key,args)=> (labels[locale][key]||key).replace(/\\{(\\w+)\\}/g,(_,k)=>args[k])}
    });toggle(true)}}
    </script><script src="/client.js"></script>`)
  } else if (['/client.js', '/react.js', '/react-dom.js'].includes(url.pathname)) {
    const id = url.pathname.slice(1, -3)
    res.setHeader('Content-type', 'application/javascript')
    res.end(
      readFileSync(
        id === 'client'
          ? join(app, 'client.js')
          : join(dirname(fileURLToPath(import.meta.resolve(id))), 'umd', id + '.development.js'),
      ),
    )
  } else if (url.pathname === '/media/status') {
    const { mediaStatus } = await import(pathToFileURL(join(app, 'index.js')))
    const status = mediaStatus()
    const cli = status.providers.find((p) => p.id === 'doubao-cli')
    Object.assign(cli, { configured: true })
    Object.assign(cli.models[0], {
      desc: '本机豆包账号 · 按账号额度使用',
      descEn: 'Doubao account on this device',
    })
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify(status))
  } else if (!['/media/import', '/media/file', '/media/example', '/media/delete'].includes(url.pathname)) {
    res.writeHead(403)
    res.end()
  } else await handler(req, res)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const url = 'http://127.0.0.1:' + server.address().port
let browser
const errors = []
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1024, height: 760 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })

  const el = (s) => page.locator(s)
  const press = (name) => page.getByRole('button', { name, exact: true }).click()
  const shot = async (id) => {
    await page.evaluate(async () => {
      await Promise.all([...document.images].map((img) => img.decode()))
      await document.fonts.ready
    })
    await page.screenshot({ path: join(tmp, id + '.png') })
    const overflow = await page.evaluate(
      () =>
        document.querySelector('.dshm-scroll').scrollWidth -
        document.querySelector('.dshm-scroll').clientWidth,
    )
    assert.ok(overflow < 2, 'horizontal overflow ' + overflow)
  }
  await page.goto(url)
  await el('.dshm-grid img[data-ready=true]').last().waitFor()
  await el('.dshm-pick').first().click()
  await el('.dshm-choice').filter({ hasText: '豆包 CLI' }).click()
  assert.match(await el('.dshm-pick').first().innerText(), /豆包 CLI/)
  await shot('ideas')
  assert.equal(await el('.dshm-tile').count(), 6)
  await el('.dshm-thumb').first().click()
  await page.keyboard.press('ArrowRight')
  assert.equal(await el('dialog h2').textContent(), '水墨山水')
  await el('dialog .dshm-primary').click()
  assert.match(await el('.dshm-field').inputValue(), /水墨/)
  await page.setViewportSize({ width: 365, height: 680 })
  await el('.dshm-pick').last().click()
  await shot('narrow')
  await press('4:5')
  assert.equal(await el('.dshm-tiers').count(), 0)
  await el('.dshm-pick').first().click()
  await page.keyboard.press('Escape')
  await press('生图设置')
  await el('.dshm-keys').waitFor()
  await shot('settings')
  await el('.dshm-service').first().getByRole('button').click()
  await el('input[type=file]').setInputFiles(sample)
  await el('dialog textarea').fill('测试图')
  await press('导入我的图像')
  await el('dialog').waitFor({ state: 'detached' })
  await el('.dshm-thumb').first().waitFor()
  assert.equal(await el('.dshm-count').textContent(), '1')
  const imported = await page.evaluate(() => JSON.parse(localStorage.getItem('dsh-media-skills.works'))[0])
  assert.deepEqual(readFileSync(imported.file), readFileSync(sample))
  await page.reload()
  await el('.dshm-thumb').first().click()
  await shot('mobile')
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 1024, height: 760 })
  await el('.dshm-thumb').first().click()
  await shot('detail')
  await press('删除')
  await press('取消')
  assert.ok(existsSync(imported.file))
  await press('删除')
  await press('确认删除')
  await el('.dshm-empty').waitFor()
  assert.ok(!existsSync(imported.file))
  console.log('PASS import/preview/navigation/confirmation/deletion/empty state')
  let requests = []
  let finish
  await page.route('**/media/generate', async (route) => {
    requests.push(route.request().postDataJSON())
    if (requests.length === 1) {
      await new Promise((resolve) => (finish = resolve))
      await route.fulfill({ status: 502, json: { message: 'test failure' } })
    } else {
      let path = join(workspace, 'uploads/media/test.png')
      copyFileSync(sample, path)
      await route.fulfill({ json: { ok: true, file: path, model: 'demo' } })
    }
  })
  await el('.dshm-field').fill('original prompt')
  await el('.dshm-field').press('Control+Enter')
  await el('.dshm-pending').waitFor()
  await page.evaluate(() => {
    toggle(false)
    toggle(true)
  })
  await el('.dshm-pending').waitFor()
  await el('.dshm-field').fill('next draft')
  await shot('pending')
  finish()
  await press('重试')
  await el('.dshm-thumb').waitFor()
  assert.equal(requests.length, 2)
  assert.equal(requests[0].size, '')
  assert.equal(requests[0].provider, 'doubao-cli')
  assert.equal(requests[0].ratio, '4:5')
  assert.deepEqual(requests[0], requests[1])
  assert.equal(await el('.dshm-field').inputValue(), 'next draft')
  assert.equal(await el('.dshm-count').textContent(), '1')
  console.log('PASS unmount/retry/prompt/ratio/provider')
  for (const lang of ['zh', 'en']) {
    await page.goto(url + '/?gallery&lang=' + lang)
    await el('.dshm-thumb').first().waitFor()
    await page.mouse.move(0, 0)
    await shot('works-' + lang)
    await el('.dshm-pick').first().click()
    await shot('picker-' + lang)
    await page.keyboard.press('Escape')
    await el('.dshm-tabs button').first().click()
    await shot('ideas-' + lang)
    await el('.dshm-thumb').first().click()
    await shot('preview-' + lang)
  }
  await page.goto(url + '/?gallery&dark')
  await el('.dshm-pick').first().click()
  await shot('dark')
  await el('.dshm-choice').filter({ hasText: 'Kolors' }).click()
  await el('.dshm-pick').last().click()
  await press('1K')
  assert.match(await el('.dshm-pick').last().innerText(), /1K/)
  console.log('Screenshots:', tmp)
  assert.deepEqual(errors, [])
  console.log('PASS locales/desktop/dark')
} finally {
  await browser?.close()
  server.closeAllConnections()
  server.close()
  rmSync(workspace, { recursive: true, force: true })
}
