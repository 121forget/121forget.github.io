import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ACTIONS_DIR = path.join(ROOT, 'actions')
const PUBLIC_DIR = path.join(ROOT, 'docs', 'public')
const PACKAGES_OUT = path.join(PUBLIC_DIR, 'packages')

export const ACTION_CATEGORIES = {
  script: { label: '脚本', description: '在本机处理文本或执行命令的脚本动作' },
  site: { label: '网站', description: '用浏览器打开网站搜索或直达网页的动作' }
}

export const ACTION_TYPES = {
  scripts: { label: '脚本执行', short: '脚本' },
  predicates: { label: 'JavaScript 判定', short: '判定' },
  regexps: { label: '正则表达式', short: '正则' },
  searchers: { label: '网页搜索', short: '搜索' },
  prompts: { label: 'AI 对话', short: 'AI' },
  models: { label: '分类模型', short: '模型' }
}

const KEY_FIELDS = new Set([
  'openaiApiKey', 'openai_api_key',
  'anthropicApiKey', 'anthropic_api_key',
  'geminiApiKey', 'gemini_api_key',
  'xaiApiKey', 'xai_api_key',
  'deepseekApiKey', 'deepseek_api_key',
  'openrouterApiKey', 'openrouter_api_key'
])

function assertSlug(slug) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    throw new Error(`目录名 "${slug}" 不合法：只能使用小写字母、数字和连字符（如 my-script）`)
  }
}

function checkNoSecrets(value, trail = '') {
  if (Array.isArray(value)) {
    value.forEach((item, i) => checkNoSecrets(item, `${trail}[${i}]`))
    return
  }
  if (!value || typeof value !== 'object') return
  for (const [k, v] of Object.entries(value)) {
    const next = trail ? `${trail}.${k}` : k
    if ((KEY_FIELDS.has(k) || /api[_-]?key$/i.test(k)) && typeof v === 'string' && v.trim() !== '') {
      throw new Error(`配置中不能包含 API 密钥字段（${next}），请先在软件里清除密钥再导出`)
    }
    if (k === 'providers' && Array.isArray(v) && v.length > 0) {
      throw new Error(`配置中不能包含 providers 凭证信息（${next}）`)
    }
    checkNoSecrets(v, next)
  }
}

function validateConfig(config, slug) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error(`${slug}: 配置文件必须是 JSON 对象`)
  }
  if (config.schemaVersion !== 1) {
    throw new Error(`${slug}: 缺少 schemaVersion: 1（请使用 RustyText 的导出功能生成）`)
  }
  checkNoSecrets(config)

  const types = []
  let itemCount = 0
  const clean = { schemaVersion: 1 }

  for (const key of Object.keys(ACTION_TYPES)) {
    const arr = config[key]
    if (arr === undefined) continue
    if (!Array.isArray(arr)) throw new Error(`${slug}: 字段 "${key}" 必须是数组`)
    if (arr.length === 0) continue
    arr.forEach((item, i) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new Error(`${slug}: ${key}[${i}] 必须是对象`)
      }
    })
    types.push(key)
    itemCount += arr.length
    clean[key] = arr
  }

  if (types.length === 0) {
    throw new Error(`${slug}: 配置里没有任何可分享条目（支持 ${Object.keys(ACTION_TYPES).join(' / ')}）`)
  }
  return { clean, types, itemCount }
}

function resolveCategory(meta, config, slug) {
  if (meta.category !== undefined) {
    if (!Object.prototype.hasOwnProperty.call(ACTION_CATEGORIES, meta.category)) {
      throw new Error(`${slug}: meta.category 只能是 "script"（脚本）或 "site"（网站）`)
    }
    return meta.category
  }
  if (Array.isArray(config.scripts) && config.scripts.length > 0) return 'script'
  if (Array.isArray(config.predicates) && config.predicates.length > 0) return 'script'
  if (Array.isArray(config.searchers) && config.searchers.length > 0) return 'site'
  throw new Error(`${slug}: 无法自动判断分类（仅正则/模型/AI 提示词时请显式填写 meta.category: "script" 或 "site"）`)
}

function main() {
  fs.mkdirSync(PACKAGES_OUT, { recursive: true })
  for (const old of fs.readdirSync(PACKAGES_OUT)) {
    if (old.endsWith('.json')) fs.unlinkSync(path.join(PACKAGES_OUT, old))
  }

  if (!fs.existsSync(ACTIONS_DIR)) fs.mkdirSync(ACTIONS_DIR, { recursive: true })

  const items = []
  const errors = []
  const dirs = fs.readdirSync(ACTIONS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('_'))
    .map(d => d.name)
    .sort()

  const seenIds = new Set()

  for (const slug of dirs) {
    const dir = path.join(ACTIONS_DIR, slug)
    try {
      assertSlug(slug)
      const metaPath = path.join(dir, 'meta.json')
      if (!fs.existsSync(metaPath)) throw new Error(`${slug}: 缺少 meta.json`)
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'))

      if (!meta.name || typeof meta.name !== 'string') throw new Error(`${slug}: meta.json 缺少 name`)
      if (!meta.description || typeof meta.description !== 'string') throw new Error(`${slug}: meta.json 缺少 description`)

      const id = meta.id || slug
      if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error(`${slug}: meta.id 格式不正确`)
      if (seenIds.has(id)) throw new Error(`${slug}: id "${id}" 与其他动作重复`)
      seenIds.add(id)

      const configRel = meta.file || 'config.json'
      const configPath = path.resolve(dir, configRel)
      if (!configPath.startsWith(dir + path.sep)) throw new Error(`${slug}: file 路径不能指向目录外`)
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
      const { clean, types, itemCount } = validateConfig(config, slug)
      const category = resolveCategory(meta, clean, slug)
      const langs = [...new Set((clean.scripts || []).map(s => s.lang).filter(Boolean))]

      const tags = Array.isArray(meta.tags) ? meta.tags.filter(t => typeof t === 'string') : []
      const outName = `${slug}.json`
      fs.writeFileSync(path.join(PACKAGES_OUT, outName), JSON.stringify(clean, null, 2) + '\n', 'utf8')

      const readmePath = path.join(dir, 'README.md')
      const detail = fs.existsSync(readmePath) ? fs.readFileSync(readmePath, 'utf8').trim() : ''

      items.push({
        id,
        slug,
        name: meta.name,
        description: meta.description,
        version: meta.version || '1.0.0',
        author: meta.author || '匿名',
        tags,
        featured: Boolean(meta.featured),
        updated: meta.updated || '',
        category,
        types,
        langs,
        itemCount,
        packageUrl: `packages/${outName}`,
        detail
      })
    } catch (err) {
      errors.push(err.message)
    }
  }

  if (errors.length) {
    console.error('动作目录校验失败：\n' + errors.map(e => `  - ${e}`).join('\n'))
    process.exit(1)
  }

  items.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1
    return (b.updated || '').localeCompare(a.updated || '') || a.name.localeCompare(b.name, 'zh-CN')
  })

  const catalog = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    total: items.length,
    categories: ACTION_CATEGORIES,
    types: ACTION_TYPES,
    items
  }

  fs.writeFileSync(path.join(PUBLIC_DIR, 'catalog.json'), JSON.stringify(catalog, null, 2), 'utf8')
  console.log(`已生成目录：${items.length} 个动作 -> docs/public/catalog.json`)
}

main()
