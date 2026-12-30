<script setup>
import { computed, onMounted, ref } from 'vue'

const base = import.meta.env.BASE_URL
const withBase = (p) => (base.endsWith('/') ? base : base + '/') + String(p).replace(/^\//, '')

const RAW_BASE = 'https://raw.githubusercontent.com/121forget/RustyText/refs/heads/main/extensions'
const INDEX_URL = `${RAW_BASE}/extensions-index.json`
const DOWNLOAD_PAGE = 'https://github.com/121forget/RustyText/tree/main/extensions'
const OPEN_SETTINGS = 'rustytext://open'
const rawLink = (file) => `${RAW_BASE}/${encodeURIComponent(file)}`

// 与 rustytext-native/extensions/extensions-index.json 保持一致，网络受限时作为兜底展示。
const FALLBACK_EXTENSIONS = [
  {
    id: 'editor-jump',
    name: '跳到编辑器',
    description: '拖选文件位置后跳转到编辑器的指定行，点击跳转时按需定位来源项目。',
    version: '1.0.0',
    packages: {
      x64: {
        file: 'rustytext-editor-jump-1.0.0-windows-x64.rtxext',
        sha256: '94846fa34b8546a69c24cbe7a57f113d51940bd128f14d575c28c2549947842f'
      }
    }
  }
]

const extensions = ref(FALLBACK_EXTENSIONS)
const catalogOnline = ref(false)
const catalogNote = ref('当前展示内置目录快照；可在应用「扩展设置 → 可安装 → 读取列表」获取最新列表。')

const officialPackage = computed(() => {
  for (const ext of extensions.value) {
    for (const pkg of Object.values(ext.packages || {})) {
      if (pkg && pkg.file) return pkg
    }
  }
  return null
})

onMounted(async () => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 6000)
  try {
    const res = await fetch(INDEX_URL, { signal: controller.signal, cache: 'no-cache' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (data && data.schemaVersion === 1 && Array.isArray(data.extensions) && data.extensions.length) {
      extensions.value = data.extensions
      catalogOnline.value = true
      catalogNote.value = '已同步官方扩展目录索引（schemaVersion 1）。'
    }
  } catch {
    // 保留内置快照
  } finally {
    clearTimeout(timer)
  }
})

const TEMPLATE = JSON.stringify(
  {
    format: 'rustytext-extension',
    schemaVersion: 1,
    id: 'ticket-number',
    name: '工单编号助手',
    version: '1.0.0',
    recognitions: [{ id: 'ticket', name: '工单编号', pattern: '^TASK-[0-9]+$' }],
    actions: [{ id: 'extract', name: '提取工单数字', pattern: '^TASK-', replacement: '' }]
  },
  null,
  2
)

const draft = ref(TEMPLATE)
const copied = ref(false)
let copyTimer = null

function byteLength(str) {
  return new TextEncoder().encode(str).length
}

function validId(id) {
  return typeof id === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(id)
}

function validLabel(label) {
  return typeof label === 'string' && label.trim().length > 0 && label.length <= 80 && !/[\x00-\x1f\x7f]/.test(label)
}

function checkItems(list, label, seen) {
  if (!Array.isArray(list)) return [`${label} 必须是数组`]
  if (list.length > 8) return [`${label} 最多 8 条`]
  const errors = []
  list.forEach((item, i) => {
    const prefix = `${label}[${i}]`
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      errors.push(`${prefix} 必须是对象`)
      return
    }
    const allowed = label === 'recognitions' ? ['id', 'name', 'pattern'] : ['id', 'name', 'pattern', 'replacement']
    const unknown = Object.keys(item).filter((k) => !allowed.includes(k))
    if (unknown.length) errors.push(`${prefix} 含未知字段：${unknown.join(', ')}`)
    if (!validId(item.id)) errors.push(`${prefix}.id 需为 1–48 位小写字母开头的字母/数字/连字符`)
    else if (seen.has(item.id)) errors.push(`${prefix}.id 重复：${item.id}`)
    else seen.add(item.id)
    if (!validLabel(item.name)) errors.push(`${prefix}.name 需非空、≤80 字符且不含控制字符`)
    if (typeof item.pattern !== 'string' || !item.pattern || byteLength(item.pattern) > 1024) {
      errors.push(`${prefix}.pattern 需非空且 ≤1024 字节`)
    } else {
      try {
        new RegExp(item.pattern)
      } catch {
        errors.push(`${prefix}.pattern 不是合法正则（注意：客户端使用 Rust regex 语法）`)
      }
    }
    if (label === 'actions' && (typeof item.replacement !== 'string' || byteLength(item.replacement) > 1024)) {
      errors.push(`${prefix}.replacement 需为字符串且 ≤1024 字节`)
    }
  })
  return errors
}

const checkResult = computed(() => {
  const text = draft.value.trim()
  if (!text) return { ok: false, errors: ['请输入扩展包 JSON'], meta: null }
  const size = byteLength(text)
  if (size > 64 * 1024) return { ok: false, errors: [`文件超过 64 KiB（当前 ${size} 字节）`], meta: null }

  let data
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch (err) {
    return { ok: false, errors: [`JSON 解析失败：${err.message}`], meta: null }
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, errors: ['顶层必须是 JSON 对象'], meta: null }
  }

  const errors = []
  const allowed = ['format', 'schemaVersion', 'id', 'name', 'version', 'recognitions', 'actions']
  const unknown = Object.keys(data).filter((k) => !allowed.includes(k))
  if (unknown.length) errors.push(`含未知字段：${unknown.join(', ')}`)
  if (data.format !== 'rustytext-extension') errors.push('format 必须为 "rustytext-extension"')
  if (data.schemaVersion !== 1) errors.push('schemaVersion 必须为 1')
  if (!validId(data.id)) errors.push('id 需为 1–48 位小写字母开头的字母/数字/连字符')
  else if (data.id === 'editor-jump') errors.push('id "editor-jump" 为官方在线扩展保留，不可使用')
  if (!validLabel(data.name)) errors.push('name 需非空、≤80 字符且不含控制字符')
  if (!validLabel(data.version)) errors.push('version 需非空、≤80 字符且不含控制字符')

  if (data.recognitions === undefined) errors.push('缺少 recognitions 字段')
  if (data.actions === undefined) errors.push('缺少 actions 字段')
  if (Array.isArray(data.recognitions) && Array.isArray(data.actions) && !data.recognitions.length && !data.actions.length) {
    errors.push('recognitions 与 actions 不能同时为空')
  }
  errors.push(...checkItems(data.recognitions, 'recognitions', new Set()))
  errors.push(...checkItems(data.actions, 'actions', new Set()))

  return {
    ok: errors.length === 0,
    errors,
    meta: errors.length === 0 ? { id: data.id, name: data.name, size } : null
  }
})

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copied.value = true
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => (copied.value = false), 2000)
}

function downloadDraft() {
  if (!checkResult.value.ok) return
  const blob = new Blob([draft.value], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${checkResult.value.meta.id}.rtxext`
  a.click()
  URL.revokeObjectURL(url)
}

function openSettings() {
  const a = document.createElement('a')
  a.href = OPEN_SETTINGS
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

const specs = [
  { item: '文件大小', limit: '≤ 64 KiB（UTF-8）' },
  { item: '包 / 条目标识 id', limit: '1–48 字符，小写字母开头，仅 a–z、0–9、连字符 -' },
  { item: '识别 / 动作条目数', limit: '各最多 8 条，两类不能同时为空' },
  { item: 'pattern / replacement', limit: '各 ≤ 1024 字节；pattern 需为合法 Rust 正则' },
  { item: '单次处理文本', limit: '≤ 64 KiB；超过则跳过识别或替换' },
  { item: '安装数量', limit: '最多安装 32 个本地声明式扩展包' }
]

const compares = [
  {
    dim: '分发形式',
    ext: '官方在线目录的 .rtxext 包，或本地 .rtxext 声明文件',
    action: '动作库中的 JSON 配置包（scripts / searchers 等）'
  },
  {
    dim: '安装位置',
    ext: '设置 → 扩展设置（在线扩展在「可安装」，本地包在「高级设置」）',
    action: '打开应用安装（rustytext:// 深链），或设置 → 通用 → 导入配置'
  },
  {
    dim: '可执行能力',
    ext: '在线包带专用辅助程序；本地包为纯数据，不执行代码或命令',
    action: '可包含 JS / Python / Shell / PowerShell 脚本，等同本机运行代码'
  },
  {
    dim: '在规则中的引用',
    ext: '识别条件 ext-case:<包id>/<条目id>；动作 ext-action:<包id>/<条目id>',
    action: '导入后在自定义列表与规则中按条目选用'
  }
]
</script>

<template>
  <div class="ext-page">
    <section class="ext-hero">
      <div class="ext-hero-text">
        <div class="hero-badge"><span class="dot"></span> 应用扩展 · 官方目录与 .rtxext 声明包</div>
        <h1>扩展 RustyText 的能力边界</h1>
        <p class="hero-slogan">按需安装，不改变主程序，也不覆盖你的配置</p>
        <p class="hero-sub">
          扩展是 RustyText 的独立能力模块，在「设置 → 扩展设置」中安装、启用、禁用与卸载。
          既有官方目录分发的「跳到编辑器」，也支持社区以纯数据 JSON 制作本地 .rtxext 声明包。
        </p>
        <div class="hero-btns">
          <button class="rt-btn rt-btn--primary" type="button" @click="openSettings">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7Z" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.08.66.58 1.15 1.24 1.15H21a2 2 0 1 1 0 4h-.36A1.7 1.7 0 0 0 19.4 15Z" /></svg>
            打开扩展设置
          </button>
          <a class="rt-btn rt-btn--ghost" :href="withBase('guide.html')">查看使用指南</a>
        </div>
        <p class="hero-hint">需已安装 RustyText 桌面端；点击「打开扩展设置」会通过 rustytext:// 协议唤起本机应用。</p>
      </div>

      <div class="rt-card ext-hero-card">
        <span class="rt-pill">两类扩展，边界清晰</span>
        <div class="summary-row">
          <span class="summary-key">在线扩展</span>
          <span>官方目录分发 · 带专用辅助程序 · SHA-256 校验</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">本地 .rtxext</span>
          <span>纯 JSON 数据 · 只做正则识别与字面替换 · 不执行代码</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">与动作库</span>
          <span>扩展管能力模块，动作库管可导入的规则与脚本配置</span>
        </div>
      </div>
    </section>

    <section id="catalog" class="ext-sec">
      <div class="sec-head">
        <div>
          <h2>在线扩展目录</h2>
          <p>打开「设置 → 扩展设置 → 可安装」，点击「读取列表」获取当前系统架构可安装的官方扩展。</p>
        </div>
        <span class="rt-pill" :class="catalogOnline ? 'rt-pill--neutral' : 'rt-pill--warm'">
          {{ catalogOnline ? '已同步官方索引' : '内置目录快照' }}
        </span>
      </div>

      <div class="ext-grid">
        <article v-for="ext in extensions" :key="ext.id" class="rt-card ext-card">
          <div class="ext-card-top">
            <div class="ext-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19h16M7 16V7l5-3 5 3v9" /><path d="M10 10h4M10 13h4" /></svg>
            </div>
            <div class="ext-card-meta">
              <h3>{{ ext.name }}</h3>
              <span class="ext-sub">id: {{ ext.id }} · v{{ ext.version }}</span>
            </div>
            <span class="rt-pill rt-pill--neutral">官方</span>
          </div>
          <p class="ext-desc">{{ ext.description }}</p>
          <template v-for="(pkg, arch) in ext.packages" :key="arch">
            <div class="pkg-box">
              <div class="pkg-row"><span>适用架构</span><strong>Windows {{ arch }}</strong></div>
              <div class="pkg-row"><span>包名</span><code>{{ pkg.file }}</code></div>
              <div class="pkg-row"><span>SHA-256</span><code class="hash" :title="pkg.sha256">{{ pkg.sha256 }}</code></div>
            </div>
            <div class="ext-actions">
              <a class="rt-btn rt-btn--primary rt-btn--sm" :href="rawLink(pkg.file)" :download="pkg.file">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" /></svg>
                直接下载 .rtxext
              </a>
              <a class="rt-btn rt-btn--ghost rt-btn--sm" :href="DOWNLOAD_PAGE" target="_blank" rel="noopener">GitHub 下载页</a>
            </div>
          </template>
        </article>
      </div>
      <p class="catalog-note">{{ catalogNote }}</p>
    </section>

    <section id="install" class="ext-sec">
      <div class="sec-head">
        <div>
          <h2>安装与管理</h2>
          <p>在线扩展与本地声明包走不同入口，安装前请确认来源与版本。</p>
        </div>
      </div>
      <div class="install-grid">
        <div class="rt-card step-card">
          <span class="step-num">1</span>
          <h3>读取在线列表</h3>
          <p>在「扩展设置 → 扩展管理」切到「可安装」，点击「读取列表」，从官方 GitHub 仓库拉取适配当前架构的扩展索引。网络受限时可展开「高级设置」打开 GitHub 下载页。</p>
        </div>
        <div class="rt-card step-card">
          <span class="step-num">2</span>
          <h3>下载并安装</h3>
          <p>点击「下载并安装」，应用会校验包文件名、版本号与 <strong>SHA-256 完整性哈希</strong>。网络受限时也可在本页直接下载官方 <code>.rtxext</code> 包，再通过「高级设置 → 安装本地扩展包…」导入。安装后可在详情里配置编辑器与项目目录，并控制是否拖拽工具栏自动追加。</p>
        </div>
        <div class="rt-card step-card">
          <span class="step-num">3</span>
          <h3>启用与卸载</h3>
          <p>切回「已安装」即可启用或禁用扩展，卸载需二次确认且仅移除扩展文件，编辑器与项目目录设置会保留。升级版本请先卸载旧版再安装新版。</p>
        </div>
      </div>
      <div class="rt-card local-install">
        <div>
          <span class="rt-pill rt-pill--warm">本地声明式扩展</span>
          <h3>离线安装 .rtxext 包</h3>
          <p>「扩展设置 → 高级设置 → 安装本地扩展包…」中选择本地 <code>.rtxext</code> 文件即可安装（也支持导入下方下载的官方扩展包）。启用后，声明包内的 <code>recognitions</code> 进入规则的识别条件、<code>actions</code> 进入可选动作，直接下拉勾选。</p>
        </div>
        <div class="local-btns">
          <a v-if="officialPackage" class="rt-btn rt-btn--primary" :href="rawLink(officialPackage.file)" :download="officialPackage.file">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" /></svg>
            直接下载官方扩展包
          </a>
          <a class="rt-btn rt-btn--ghost" :href="withBase('extensions/ticket-number.rtxext')" download="ticket-number.rtxext">下载示例包</a>
        </div>
      </div>
    </section>

    <section id="local" class="ext-sec">
      <div class="sec-head">
        <div>
          <h2>本地声明式扩展包（.rtxext）</h2>
          <p>纯数据 JSON 声明包，只读取正则规则与字面替换文本，不加载可执行程序、不执行脚本或系统命令。</p>
        </div>
      </div>
      <div class="local-grid">
        <div class="rt-card spec-card">
          <h3>规格与限制</h3>
          <table class="spec-table">
            <tbody>
              <tr v-for="row in specs" :key="row.item">
                <td>{{ row.item }}</td>
                <td>{{ row.limit }}</td>
              </tr>
            </tbody>
          </table>
          <p class="fine-print">超出上述限制、含未知字段或正则无效的包会被客户端拒绝安装；替换采用纯字面文本，不展开捕获组。</p>
        </div>
        <div class="rt-card template-card">
          <div class="template-head">
            <h3>最小模板</h3>
            <button class="rt-btn rt-btn--ghost rt-btn--sm" type="button" @click="copyText(TEMPLATE)">
              {{ copied ? '已复制' : '复制模板' }}
            </button>
          </div>
          <pre class="code-preview">{{ TEMPLATE }}</pre>
          <p class="fine-print">示例「工单编号助手」可识别 <code>^TASK-[0-9]+$</code> 并提取工单数字；对应的现成包可在上方「下载示例包」获取。</p>
        </div>
      </div>
    </section>

    <section id="validate" class="ext-sec">
      <div class="sec-head">
        <div>
          <h2>扩展包校验与导出</h2>
          <p>按客户端 <code>extensions.rs</code> 的解析规则做本地校验，通过后可直接导出为 <code>.rtxext</code> 文件。校验在浏览器内完成，不会上传内容。</p>
        </div>
      </div>
      <div class="rt-card builder-card">
        <div class="builder-head">
          <label for="ext-json">扩展包 JSON</label>
          <div class="builder-btns">
            <button class="rt-btn rt-btn--ghost rt-btn--sm" type="button" @click="draft = TEMPLATE">恢复模板</button>
            <button class="rt-btn rt-btn--primary rt-btn--sm" type="button" :disabled="!checkResult.ok" @click="downloadDraft">下载 .rtxext</button>
          </div>
        </div>
        <textarea id="ext-json" v-model="draft" class="json-input" spellcheck="false" rows="12"></textarea>
        <div class="check-box" :class="checkResult.ok ? 'is-ok' : 'is-err'">
          <template v-if="checkResult.ok">
            <strong>校验通过</strong>
            <span>{{ checkResult.meta.name }}（{{ checkResult.meta.id }}）· {{ checkResult.meta.size }} 字节，可导出安装。</span>
          </template>
          <template v-else>
            <strong>待修正（{{ checkResult.errors.length }} 项）</strong>
            <ul>
              <li v-for="(err, i) in checkResult.errors" :key="i">{{ err }}</li>
            </ul>
          </template>
        </div>
        <p class="fine-print">正则语法按 JavaScript 做基础校验；客户端实际使用 Rust regex，请勿依赖 lookaround 等 Rust 不支持的语法。</p>
      </div>
    </section>

    <section id="compare" class="ext-sec">
      <div class="sec-head">
        <div>
          <h2>扩展与动作库的区别</h2>
          <p>两者定位不同，可按需要搭配使用。</p>
        </div>
      </div>
      <div class="rt-card compare-card">
        <table class="compare-table">
          <thead>
            <tr><th>维度</th><th>应用扩展</th><th>社区动作库</th></tr>
          </thead>
          <tbody>
            <tr v-for="row in compares" :key="row.dim">
              <th>{{ row.dim }}</th>
              <td>{{ row.ext }}</td>
              <td>{{ row.action }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="safety-note">
        <strong>安全提示：</strong>在线扩展请只通过「设置 → 扩展设置 → 可安装」获取；第三方 <code>.rtxext</code> 虽不执行代码，但错误正则仍可能误匹配或误替换文本，安装前建议先审查看来源与规则。
      </div>
    </section>

    <section class="ext-banner rt-card">
      <div>
        <span class="rt-pill">社区动作库</span>
        <h3>寻找现成的文本处理与网站搜索动作</h3>
        <p>与扩展互补，动作库提供可直接导入的脚本与搜索配置，支持预览下载与打开应用安装。</p>
      </div>
      <a class="rt-btn rt-btn--primary" :href="withBase('actions.html')">进入动作库</a>
    </section>
  </div>
</template>

<style scoped>
.ext-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 40px 24px 88px;
}

.ext-hero {
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: 32px;
  align-items: center;
  padding: 12px 0 32px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 4px;
  background: var(--paper-card);
  color: var(--paper-accent-text);
  border: 1px solid var(--paper-border);
  box-shadow: var(--paper-shadow);
  font-size: 12.5px;
  font-weight: 600;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--paper-accent);
}

.ext-hero h1 {
  margin: 20px 0 6px;
  font-size: 44px;
  line-height: 1.18;
  letter-spacing: -0.02em;
  font-weight: 800;
  font-family: var(--paper-font-serif);
  border: none;
  padding: 0;
}

.hero-slogan {
  margin: 0 0 14px;
  font-size: 19px;
  font-weight: 600;
  color: var(--paper-accent-text);
}

.hero-sub {
  margin: 0 0 24px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--paper-text-2);
  max-width: 620px;
}

.hero-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hero-hint {
  margin: 14px 0 0;
  font-size: 12.5px;
  color: var(--paper-text-2);
}

.ext-hero-card {
  position: relative;
  padding: 22px;
}

.ext-hero-card::after {
  content: '';
  position: absolute;
  top: -14px;
  right: 28px;
  width: 22px;
  height: 30px;
  background-color: var(--paper-clip-wire);
  -webkit-mask: var(--paper-clip) center / contain no-repeat;
  mask: var(--paper-clip) center / contain no-repeat;
  transform: rotate(10deg);
  filter: drop-shadow(0.8px 1.5px 1px rgba(35, 28, 18, 0.24));
  pointer-events: none;
}

.summary-row {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 0;
  border-bottom: 1px dashed var(--vp-c-divider);
  font-size: 13px;
  line-height: 1.6;
  color: var(--paper-text-2);
}

.summary-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.summary-key {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--paper-text);
  font-family: var(--paper-font-serif);
}

.ext-sec {
  margin-top: 36px;
}

.sec-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.sec-head h2 {
  margin: 0 0 6px;
  font-size: 23px;
  font-family: var(--paper-font-serif);
  border: none;
  padding: 0;
}

.sec-head p {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--paper-text-2);
}

.ext-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 18px;
}

.ext-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ext-card-top {
  display: flex;
  align-items: center;
  gap: 14px;
}

.ext-icon {
  flex: none;
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  border-radius: 4px;
  background: var(--paper-accent-soft);
  border: 1px solid var(--paper-border);
  color: var(--paper-accent-text);
}

.ext-card-meta {
  flex: 1;
  min-width: 0;
}

.ext-card-meta h3 {
  margin: 0 0 2px;
  font-size: 17px;
  font-family: var(--paper-font-serif);
  border: none;
  padding: 0;
}

.ext-sub {
  font-size: 12px;
  color: var(--paper-text-2);
  font-family: var(--vp-font-family-mono);
}

.ext-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--paper-text-2);
}

.pkg-box {
  background: var(--paper-code-bg);
  border: 1px solid var(--paper-border);
  border-radius: 4px;
  padding: 10px 12px;
  display: grid;
  gap: 6px;
}

.pkg-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 12px;
  color: var(--paper-text-2);
}

.pkg-row > span:first-child {
  flex: none;
  width: 66px;
}

.pkg-row code {
  font-size: 11.5px;
  word-break: break-all;
  color: var(--paper-text);
}

.pkg-row .hash {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ext-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: auto;
}

.catalog-note {
  margin: 12px 0 0;
  font-size: 12.5px;
  color: var(--paper-text-2);
}

.install-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.step-card h3 {
  margin: 10px 0 8px;
  font-size: 16px;
  font-family: var(--paper-font-serif);
  border: none;
  padding: 0;
}

.step-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.75;
  color: var(--paper-text-2);
}

.step-num {
  display: inline-grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 4px;
  background: var(--paper-accent-soft);
  border: 1px solid var(--paper-border);
  color: var(--paper-accent-text);
  font-weight: 700;
  font-size: 13px;
}

.local-install {
  margin-top: 18px;
  padding: 22px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.local-install > div:first-child {
  flex: 1 1 420px;
}

.local-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.local-install h3 {
  margin: 10px 0 6px;
  font-size: 18px;
  font-family: var(--paper-font-serif);
  border: none;
  padding: 0;
}

.local-install p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--paper-text-2);
}

.local-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.spec-card h3,
.template-card h3 {
  margin: 0 0 14px;
  font-size: 17px;
  font-family: var(--paper-font-serif);
  border: none;
  padding: 0;
}

.spec-table,
.compare-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.spec-table td,
.compare-table th,
.compare-table td {
  padding: 9px 10px;
  border-bottom: 1px dashed var(--vp-c-divider);
  text-align: left;
  vertical-align: top;
  line-height: 1.65;
}

.spec-table td:first-child,
.compare-table th {
  font-weight: 600;
  color: var(--paper-text);
  width: 36%;
}

.compare-card {
  padding: 6px 20px;
}

.compare-table thead th {
  border-bottom: 1px solid var(--paper-border);
  font-family: var(--paper-font-serif);
  width: auto;
}

.compare-table th:first-child {
  width: 14%;
}

.fine-print {
  margin: 12px 0 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--paper-text-2);
}

.template-head,
.builder-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.template-head h3 {
  margin: 0;
}

.builder-head label {
  font-size: 15px;
  font-weight: 700;
  font-family: var(--paper-font-serif);
}

.builder-btns {
  display: flex;
  gap: 8px;
}

.code-preview {
  margin: 12px 0 0;
  padding: 14px;
  background: var(--paper-code-bg);
  border: 1px solid var(--paper-border);
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.6;
  overflow: auto;
  color: var(--paper-text);
  white-space: pre;
}

.builder-card {
  display: grid;
  gap: 12px;
}

.json-input {
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  border-radius: 4px;
  border: 1px solid var(--paper-border);
  background: var(--paper-code-bg);
  color: var(--paper-text);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.6;
  resize: vertical;
}

.json-input:focus {
  border-color: var(--paper-accent);
  outline: none;
}

.check-box {
  border-radius: 4px;
  border: 1px solid var(--paper-border);
  padding: 11px 14px;
  font-size: 13px;
  line-height: 1.7;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.check-box.is-ok {
  background: var(--paper-sage-soft);
  border-color: var(--paper-sage);
}

.check-box.is-err {
  background: var(--paper-accent-soft);
  border-color: var(--paper-accent);
}

.check-box ul {
  margin: 4px 0 0;
  padding-left: 18px;
}

.safety-note {
  margin-top: 18px;
  padding: 13px 16px;
  border-left: 3px solid var(--paper-sage);
  background: var(--paper-sage-soft);
  border-radius: 0 4px 4px 0;
  font-size: 13px;
  line-height: 1.75;
  color: var(--paper-text);
}

.ext-banner {
  margin-top: 36px;
  padding: 24px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.ext-banner h3 {
  margin: 10px 0 6px;
  font-size: 20px;
  font-family: var(--paper-font-serif);
  border: none;
  padding: 0;
}

.ext-banner p {
  margin: 0;
  font-size: 14px;
  color: var(--paper-text-2);
}

@media (max-width: 900px) {
  .ext-hero,
  .install-grid,
  .local-grid {
    grid-template-columns: 1fr;
  }
  .ext-hero h1 {
    font-size: 34px;
  }
}
</style>
