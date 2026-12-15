/**
 * Route-level checks for the panel's `/media` handler.
 *
 * The handler talks to plain `http.IncomingMessage`/`ServerResponse` objects,
 * so the tests drive it with a fake pair instead of opening a socket. Every
 * case here is about a boundary the browser can reach: what it may read, what
 * it may delete, and what a cross-site page is allowed to ask for.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, existsSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createMediaHandler } from '../index.js'

const pngFixture = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a7sAAAAASUVORK5CYII=', 'base64')
const HOST = '127.0.0.1:49166'

/** Run one request through the handler and collect the response. */
function call(handler, { method = 'GET', url = '/', body, headers = {} } = {}) {
  const chunks = body === undefined ? [] : [Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body))]
  const req = {
    method,
    url,
    headers: { host: HOST, ...headers },
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk
    },
  }
  const out = { status: 0, headers: null, body: '' }
  const res = {
    writeHead(status, nextHeaders) { out.status = status; out.headers = nextHeaders },
    end(chunk) { if (chunk !== undefined) out.body += String(chunk) },
  }
  return Promise.resolve(handler(req, res)).then(() => out)
}

/** A workspace with one finished picture in `uploads/media`. */
function workspace() {
  const root = mkdtempSync(join(tmpdir(), 'dsh-media-routes-'))
  const dir = join(root, 'uploads', 'media')
  mkdirSync(dir, { recursive: true })
  const file = join(dir, '1700000000000.png')
  writeFileSync(file, Buffer.from('89504e470d0a1a0a', 'hex'))
  return { root, dir, file }
}

test('status answers with the provider table', async () => {
  const { root } = workspace()
  try {
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const out = await call(handler, { url: '/media/status' })
    assert.equal(out.status, 200)
    const body = JSON.parse(out.body)
    assert.ok(Array.isArray(body.providers) && body.providers.length > 0)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('a request without a host header is refused', async () => {
  const { root } = workspace()
  try {
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const out = await call(handler, { url: '/media/status', headers: { host: '' } })
    assert.equal(out.status, 403)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('a cross-site origin is refused', async () => {
  const { root } = workspace()
  try {
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const out = await call(handler, { url: '/media/status', headers: { origin: 'https://evil.example' } })
    assert.equal(out.status, 403)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('delete removes a file this plugin wrote', async () => {
  const { root, file } = workspace()
  try {
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const out = await call(handler, { method: 'POST', url: '/media/delete', body: { file } })
    assert.equal(out.status, 200)
    assert.equal(JSON.parse(out.body).ok, true)
    assert.equal(existsSync(file), false)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('delete refuses a path outside the media directory', async () => {
  const { root } = workspace()
  try {
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const out = await call(handler, { method: 'POST', url: '/media/delete', body: { file: '/etc/hosts' } })
    assert.equal(out.status, 403)
    assert.equal(existsSync('/etc/hosts'), true)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('delete refuses a traversal that escapes the media directory', async () => {
  const { root } = workspace()
  try {
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const out = await call(handler, { method: 'POST', url: '/media/delete', body: { file: `${root}/uploads/media/../../package.json` } })
    assert.equal(out.status, 403)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('delete of a file that is already gone still answers ok', async () => {
  const { root, file } = workspace()
  try {
    rmSync(file)
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const out = await call(handler, { method: 'POST', url: '/media/delete', body: { file } })
    assert.equal(out.status, 200)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('file refuses a traversal that escapes the media directory', async () => {
  const { root } = workspace()
  try {
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const url = `/media/file?p=${encodeURIComponent(`${root}/uploads/media/../../package.json`)}`
    const out = await call(handler, { url })
    assert.equal(out.status, 403)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('an unknown route is a 404, not a crash', async () => {
  const { root } = workspace()
  try {
    const handler = createMediaHandler({ workspaceRoot: () => root })
    const out = await call(handler, { url: '/media/nope' })
    assert.equal(out.status, 404)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('inspiration serves only the six packaged examples', async () => {
  const handler = createMediaHandler()
  for (const id of ['cat-astronaut', 'cozy-room', 'cyberpunk', 'fox-forest', 'ink-landscape', 'laptop-poster']) {
    const result = await call(handler, { url: '/media/example?id=' + id })
    assert.equal(result.status, 200)
    assert.equal(result.headers['content-type'], 'image/jpeg')
    assert.ok(result.body.length > 100)
  }
  assert.equal((await call(handler, { url: '/media/example?id=..%2F..%2Findex' })).status, 404)
})

test('local images keep their bytes and get unique names inside the workspace', async (t) => {
  const { root, dir } = workspace()
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const handler = createMediaHandler({ workspaceRoot: () => root })
  for (const [ext, type, body] of [
    ['png', 'image/png', pngFixture],
    ['jpg', 'image/jpeg', readFileSync(new URL('../examples/generated/fox-forest.jpg', import.meta.url))],
    ['webp', 'image/webp', Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA', 'base64')],
  ]) {
    const upload = async () => {
      const res = await call(handler, { method: 'POST', url: '/media/import?name=../../bad', body, headers: { 'content-type': type } })
      assert.equal(res.status, 200, type)
      const { file } = JSON.parse(res.body)
      assert.ok(file.startsWith(dir + '/') && file.endsWith('.' + ext))
      assert.deepEqual(readFileSync(file), body)
      return file
    }
    const first = await upload()
    assert.notEqual(await upload(), first)
  }
})

test('oversized, cross-site and mislabeled imports never write a file', async (t) => {
  const { root, dir } = workspace()
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const handler = createMediaHandler({ workspaceRoot: () => root })
  const upload = (body, extra) => call(handler, { method: 'POST', url: '/media/import', body, headers: { 'content-type': 'image/png', ...extra } })
  const png = pngFixture
  assert.equal((await upload(png, { origin: 'https://other.example' })).status, 403)
  assert.equal((await upload(png, { 'content-type': 'image/jpeg' })).status, 415)
  assert.equal((await upload(png.subarray(0, -12))).status, 415)
  assert.equal((await upload(Buffer.from('<svg/>'))).status, 415)
  assert.equal((await upload(png, { 'content-length': '99999999' })).status, 413)
  assert.equal((await upload(Buffer.alloc(20 * 1024 * 1024 + 1))).status, 413)
  assert.equal(readdirSync(dir).length, 1)
})
