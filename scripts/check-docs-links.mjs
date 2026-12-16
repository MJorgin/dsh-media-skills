#!/usr/bin/env node
/**
 * Validate local links and same-page anchors in the README translations.
 *
 * GitHub renders multiple README pages with hand-translated TOC anchors. A
 * renamed heading silently breaks that nav. This check rebuilds GitHub-style
 * slugs (unicode letters/numbers kept, punctuation/emoji dropped, spaces to
 * hyphens), verifies every #anchor, and confirms each local file/image target
 * exists on disk.
 */

import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const files = [
  'README.md',
  'examples/README.md',
  ...['ZH', 'ZH_TW', 'JA', 'KO', 'ES', 'DE', 'PT', 'RU']
    .map((lang) => path.join('docs', 'lang', `README_${lang}.md`)),
]

/**
 * Mirror GitHub's heading slugger (github-slugger): drop punctuation/emoji,
 * lowercase, then turn spaces into hyphens.
 *
 * Note the deliberate absence of a trim: an emoji followed by a space leaves
 * that space in place, so "## 🔑 Keys & privacy" really is "#-keys--privacy"
 * on GitHub. Trimming or collapsing here would reject correct TOC links.
 */
const slug = (heading) => heading
  .replace(/`[^`]*`/g, (m) => m.slice(1, -1))
  .replace(/!?\[[^\]]*\]\([^)]*\)/g, '')
  .toLowerCase()
  .replace(/[^\p{L}\p{N} -]/gu, '')
  .replace(/ /g, '-')

const stripInline = (line) => line
  .replace(/^#+\s*/, '')
  .replace(/`([^`]*)`/g, '$1')
  .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')

const problems = []
// The GitHub gallery and marketplace manifest stay out of the npm tarball.
const manifest = path.join(ROOT, 'screenshots.json')
const rawRoot = 'https://raw.githubusercontent.com/MJorgin/dsh-media-skills/main/'
const checkGallery = await access(manifest).then(() => true, () => false)
if (checkGallery) {
  const screenshots = JSON.parse(await readFile(manifest, 'utf8'))
  if (!Array.isArray(screenshots) || !screenshots.length || screenshots.length > 8) {
    throw new Error('Expected 1–8 images in screenshots.json')
  }
  for (const src of screenshots) await access(path.join(ROOT, src))
}

for (const relative of files) {
  const text = await (async () => {
    try {
      return await readFile(path.join(ROOT, relative), 'utf8')
    } catch {
      problems.push(`${relative} is missing`)
      return ''
    }
  })()
  if (!text) continue

  const dir = path.dirname(path.join(ROOT, relative))
  const anchors = new Set()
  for (const line of text.split(/\r?\n/)) {
    const heading = /^#{1,6}\s+(.+?)\s*$/.exec(line)
    if (heading) anchors.add(slug(stripInline(heading[1])))
  }

  const destinations = [...text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1])
  for (const match of text.matchAll(/<(?:a|img)\b[^>]*?\b(?:href|src)=["']([^"']+)["']/gi)) {
    if (checkGallery || match[1].startsWith('#') || relative === 'examples/README.md') {
      destinations.push(match[1])
    }
  }
  for (const raw of destinations) {
    const url = raw.split(/[?]/)[0]
    if (checkGallery && url.startsWith(rawRoot)) {
      const asset = url.slice(rawRoot.length)
      await access(path.join(ROOT, asset)).catch(() => problems.push(`${relative}: missing public asset ${asset}`))
    }
    if (/^(https?:|mailto:|tel:)/.test(url)) continue
    const [targetPath, rawAnchor] = url.split('#')
    const anchor = rawAnchor ? decodeURIComponent(rawAnchor) : ''

    if (!targetPath) {
      if (anchor && !anchors.has(anchor)) problems.push(`${relative}: broken anchor #${anchor}`)
      continue
    }

    const resolved = path.resolve(dir, targetPath)
    try {
      await access(resolved)
    } catch {
      problems.push(`${relative}: missing local target ${targetPath}`)
      continue
    }
    if (anchor && targetPath.endsWith('.md')) {
      const linked = await readFile(resolved, 'utf8')
      const linkedAnchors = new Set()
      for (const line of linked.split(/\r?\n/)) {
        const heading = /^#{1,6}\s+(.+?)\s*$/.exec(line)
        if (heading) linkedAnchors.add(slug(stripInline(heading[1])))
      }
      if (!linkedAnchors.has(anchor)) problems.push(`${relative}: ${targetPath}#${anchor} not found`)
    }
  }
}

if (problems.length) {
  console.error('Docs link check failed:')
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}

console.log(`Docs links OK — ${files.length} README pages`)
