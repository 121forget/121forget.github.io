import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_FILE = path.join(ROOT, 'docs', 'public', 'release.json')

const REPO = process.env.RUSTYTEXT_REPO || '121forget/RustyText'

const BUILTIN_FALLBACK = {
  tag: 'v0.6.0',
  version: '0.6.0',
  publishedAt: '2026-12-30',
  size: 24439294,
  downloadUrl: `https://github.com/${REPO}/releases/download/v0.6.0/RustyText-0.6.0-setup.exe`,
  releasesUrl: `https://github.com/${REPO}/releases/tag/v0.6.0`
}

function readExisting() {
  try {
    return JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'))
  } catch {
    return null
  }
}

async function fetchLatestRelease() {
  let lastErr
  for (let attempt = 1; attempt <= 2; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 15000)
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'rustytext-site-release-sync'
        },
        signal: controller.signal
      })
      if (!res.ok) throw new Error(`GitHub API HTTP ${res.status}`)
      return await res.json()
    } catch (err) {
      lastErr = err
    } finally {
      clearTimeout(timer)
    }
  }
  try {
    const raw = execFileSync('curl', [
      '-sS', '-f', '--max-time', '15',
      '-H', 'Accept: application/vnd.github+json',
      '-H', 'User-Agent: rustytext-site-release-sync',
      `https://api.github.com/repos/${REPO}/releases/latest`
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    return JSON.parse(raw)
  } catch (err) {
    throw new Error(lastErr.cause?.code || err.message || lastErr.message)
  }
}

async function main() {
  try {
    const data = await fetchLatestRelease()
    const assets = Array.isArray(data.assets) ? data.assets : []
    const exe = assets.find((a) => /-setup\.exe$/i.test(a.name)) || assets.find((a) => /\.exe$/i.test(a.name))
    if (!data.tag_name || !exe || !exe.browser_download_url) {
      throw new Error('最新 Release 中未找到安装包资产（-setup.exe）')
    }
    const out = {
      tag: data.tag_name,
      version: data.tag_name.replace(/^v/, ''),
      publishedAt: String(data.published_at || '').slice(0, 10),
      size: exe.size,
      downloadUrl: exe.browser_download_url,
      releasesUrl: data.html_url || `https://github.com/${REPO}/releases`
    }
    fs.writeFileSync(OUT_FILE, JSON.stringify(out, null, 2) + '\n', 'utf8')
    console.log(`已同步最新安装包信息：${out.tag} -> ${out.downloadUrl}`)
  } catch (err) {
    const fallback = readExisting() || BUILTIN_FALLBACK
    if (!fs.existsSync(OUT_FILE)) {
      fs.writeFileSync(OUT_FILE, JSON.stringify(fallback, null, 2) + '\n', 'utf8')
    }
    console.warn(`拉取最新 Release 失败（${err.message}），沿用本地 release.json：${fallback.tag}`)
  }
}

main()
