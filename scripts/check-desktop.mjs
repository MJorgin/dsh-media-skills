import { test } from 'node:test'
import assert from 'node:assert/strict'
import { desktopProviders, desktopRequest, downloadDoubao, imageLink, taskText, generateLocal } from '../desktop.js'
import { resolveProvider, joinEndpoint } from '../index.js'

test('desktop models require an explicit selection and never use the HTTP provider fallback', () => {
  assert.deepEqual(desktopProviders().map(p => p.id), ['doubao-cli', 'sd-webui'])
  for (const name of ['doubao-cli', 'sd-webui', 'uninstalled']) {
    assert.throws(() => resolveProvider(name, ''), /不可用/)
  }
})

test('local generation requires a loopback client and an app-specific JSON request', () => {
  const headers = { host: 'app', 'content-type': 'application/json', 'x-dsh-media-action': 'generate' }
  assert.ok(desktopRequest({ headers }))
  assert.ok(desktopRequest({ headers: { ...headers, host: '127.0.0.1:8080' }, socket: { remoteAddress: '::1' } }))
  for (const patch of [
    { host: 'remote.test' }, { host: 'app.remote.test' }, { 'sec-fetch-site': 'cross-site' },
    { 'content-type': 'text/plain' }, { 'x-dsh-media-action': undefined },
  ]) assert.ok(!desktopRequest({ headers: { ...headers, ...patch } }))
  assert.ok(!desktopRequest({ headers, socket: { remoteAddress: '192.0.2.1' } }))
})

test('CLI input keeps all prompt text inside the visual description', () => {
  const prompt = '小船\\雨\n"}\n--permission-mode "test"'
  assert.deepEqual(JSON.parse(taskText(prompt, '4:5').split('\n').at(-1)), { 画幅: '4:5', 画面说明: prompt })
  assert.throws(() => taskText('a', 'free text'), /画幅/)
})

test('Doubao accepts only one link, checks every redirect and omits credentials', async () => {
  const link = 'https://aka.doubaocdn.com/example'
  const cdn = 'https://p5-flow-imagex-sign.byteimg.com/image.png'
  for (const bad of [
    'NONE', 'file:///tmp/other', 'https://localhost/test', 'http://aka.doubaocdn.com/image',
    'https://aka.doubaocdn.com.other.test/file', 'https://aka.doubaocdn.com:1234/file',
    'https://user@aka.doubaocdn.com/test', link + ' ' + cdn,
  ]) assert.throws(() => imageLink(bad))
  const fetches = []
  const result = await downloadDoubao(link, undefined, async (url, opts) => {
    assert.equal(opts.redirect, 'manual')
    assert.equal(opts.credentials, 'omit')
    fetches.push(url.href)
    if (url.href === link) return Response.redirect(cdn)
    return new Response('image bytes', { headers: { 'Content-Type': 'image/png' } })
  })
  assert.equal(result.toString(), 'image bytes')
  assert.deepEqual(fetches, [link, cdn])
  let count = 0
  await assert.rejects(downloadDoubao(link, undefined, async () => {
    count++
    return Response.redirect('https://127.0.0.1/private')
  }))
  assert.equal(count, 1)
  await assert.rejects(downloadDoubao(link, undefined, async () => new Response('not an image')))
  await assert.rejects(downloadDoubao(link, undefined, async () => Response.redirect(link)))
  await assert.rejects(downloadDoubao(link, AbortSignal.timeout(1), (url, options) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, 100)
      options.signal.addEventListener('abort', () => { clearTimeout(timer); reject(options.signal.reason) })
    })), { name: 'TimeoutError' })
})

test('SD WebUI requests one image only from the local API and rejects bad sizes', async () => {
  const sample = Buffer.from('image data')
  const bytes = await generateLocal('荷塘', '816x1024', undefined, async (url, opts) => {
    assert.equal(url, 'http://127.0.0.1:7860/sdapi/v1/txt2img')
    assert.equal(opts.redirect, 'error')
    assert.deepEqual(JSON.parse(opts.body), { prompt: '荷塘', width: 816, height: 1024, batch_size: 1, n_iter: 1, steps: 20, save_images: false })
    return Response.json({ images: [sample.toString('base64')] })
  })
  assert.deepEqual(bytes, sample)
  await assert.rejects(generateLocal('a', '99999x16'), /无效/)
  await assert.rejects(generateLocal('a', '', undefined, async () => Response.json({})), /本地生图/)
})

test('the Workers AI model URL is already a complete endpoint', () => {
  const url = 'https://api.cloudflare.com/client/v4/accounts/example/ai/run/@cf/black-forest-labs/flux-1-schnell'
  assert.equal(joinEndpoint(url + '/'), url)
})
