import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')

const ID_ENV = {
  GIT_TERMINAL_PROMPT: '0',
  GIT_AUTHOR_NAME: '121forget',
  GIT_AUTHOR_EMAIL: '178645753+121forget@users.noreply.github.com',
  GIT_COMMITTER_NAME: '121forget',
  GIT_COMMITTER_EMAIL: '178645753+121forget@users.noreply.github.com'
}

const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

function git(args, { cwd = ROOT, env = {} } = {}) {
  return execFileSync('git', ['-c', 'http.version=HTTP/1.1', ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ...ID_ENV, ...env }
  }).trim()
}

console.log('1/3 生成动作目录与最新安装包信息…')
execFileSync(process.execPath, ['scripts/build-catalog.mjs'], { cwd: ROOT, stdio: 'inherit' })
execFileSync(process.execPath, ['scripts/fetch-release.mjs'], { cwd: ROOT, stdio: 'inherit' })

console.log('2/3 构建静态站点…')
execFileSync(process.execPath, ['node_modules/vitepress/bin/vitepress.js', 'build', 'docs'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, VITEPRESS_BASE: '/' }
})

console.log('3/3 推送到 gh-pages 分支…')
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rt-gh-pages-'))
const indexFile = path.join(tmpDir, 'index')
const env = { GIT_INDEX_FILE: indexFile }

try {
  let parent = ''
  try {
    parent = git(['rev-parse', '--verify', '-q', 'refs/heads/gh-pages'])
  } catch {}
  execFileSync('git', ['--work-tree', DIST, 'add', '-A', '.'], {
    cwd: DIST,
    env: { ...process.env, ...ID_ENV, ...env },
    stdio: 'inherit'
  })
  const tree = git(['write-tree'], { env })
  const parentArgs = parent ? ['-p', parent] : []
  const commit = git(['commit-tree', tree, ...parentArgs, '-m', `Deploy ${new Date().toISOString()}`], { env })

  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      git(['push', 'origin', `${commit}:refs/heads/gh-pages`])
      git(['update-ref', 'refs/heads/gh-pages', commit])
      console.log(`已推送到 gh-pages（${commit.slice(0, 7)}），GitHub Pages 将在约 1 分钟内完成上线。`)
      break
    } catch (err) {
      if (attempt === 6) throw err
      console.warn(`推送 gh-pages 失败，${attempt * 3} 秒后第 ${attempt + 1} 次重试…`)
      sleepSync(attempt * 3000)
    }
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 3 })
}
