import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PROJECT = process.env.CF_PAGES_PROJECT || 'rustytext'
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

console.log('1/2 生成动作目录并构建静态站点…')
execFileSync(process.execPath, ['scripts/build-catalog.mjs'], { cwd: ROOT, stdio: 'inherit' })
execFileSync(process.execPath, ['scripts/fetch-release.mjs'], { cwd: ROOT, stdio: 'inherit' })
execFileSync(process.execPath, ['node_modules/vitepress/bin/vitepress.js', 'build', 'docs'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, VITEPRESS_BASE: '/' }
})

console.log(`2/2 部署到 Cloudflare Pages 项目 ${PROJECT}…`)
for (let attempt = 1; attempt <= 4; attempt++) {
  try {
    execFileSync(
      process.execPath,
      [
        'node_modules/wrangler/bin/wrangler.js',
        'pages',
        'deploy',
        'docs/.vitepress/dist',
        '--project-name',
        PROJECT,
        '--branch',
        'main',
        '--commit-dirty=true'
      ],
      { cwd: ROOT, stdio: 'inherit', env: { ...process.env, CI: '1' } }
    )
    console.log(`Cloudflare Pages 主站已上线：https://${PROJECT}.pages.dev/`)
    break
  } catch (err) {
    if (attempt === 4) throw err
    console.warn(`Cloudflare 部署失败，${attempt * 4} 秒后重试…`)
    sleepSync(attempt * 4000)
  }
}
