<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const base = import.meta.env.BASE_URL
const withBase = (p) => (base.endsWith('/') ? base : base + '/') + String(p).replace(/^\//, '')

const loading = ref(true)
const error = ref('')
const items = ref([])
const typeMeta = ref({})
const categoryMeta = ref({})

const query = ref('')
const activeCategory = ref('all')
const activeTag = ref('')

const LANG_LABELS = {
  javascript: 'JavaScript',
  python: 'Python',
  shell: 'Shell',
  powershell: 'PowerShell'
}
const langLabel = (l) => LANG_LABELS[l] || l
const selected = ref(null)
const detailJson = ref('')
const jsonLoading = ref(false)
const copied = ref(false)
const copyTimer = ref(null)
const installNotice = ref(null)

function openInApp(item) {
  const absUrl = new URL(withBase(item.packageUrl), window.location.origin).href
  const deepLink = `rustytext://install?url=${encodeURIComponent(absUrl)}`

  const a = document.createElement('a')
  a.href = deepLink
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)

  installNotice.value = item
}

function dismissInstallNotice() {
  installNotice.value = null
}

const jsonCache = new Map()

const allTags = computed(() => {
  const set = new Set()
  for (const it of items.value) (it.tags || []).forEach((t) => set.add(t))
  return [...set]
})

const categoryTabs = computed(() => {
  return Object.entries(categoryMeta.value).map(([key, meta]) => ({
    key,
    label: meta.label,
    description: meta.description,
    count: items.value.filter((it) => it.category === key).length
  }))
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return items.value.filter((it) => {
    if (activeCategory.value !== 'all' && it.category !== activeCategory.value) return false
    if (activeTag.value && !(it.tags || []).includes(activeTag.value)) return false
    if (!q) return true
    const hay = [it.name, it.description, it.author, it.slug, ...(it.tags || [])].join(' ').toLowerCase()
    return hay.includes(q)
  })
})

async function openDetail(item) {
  selected.value = item
  copied.value = false
  jsonLoading.value = true
  detailJson.value = ''
  try {
    if (!jsonCache.has(item.id)) {
      const res = await fetch(withBase(item.packageUrl))
      if (!res.ok) throw new Error('加载配置文件失败')
      const data = await res.json()
      jsonCache.set(item.id, JSON.stringify(data, null, 2))
    }
    detailJson.value = jsonCache.get(item.id)
  } catch (e) {
    detailJson.value = `// ${e.message || '预览加载失败，可直接点击下载'}`
  } finally {
    jsonLoading.value = false
  }
}

function closeDetail() {
  selected.value = null
}

async function copyConfig() {
  if (!detailJson.value) return
  try {
    await navigator.clipboard.writeText(detailJson.value)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = detailJson.value
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copied.value = true
  clearTimeout(copyTimer.value)
  copyTimer.value = setTimeout(() => (copied.value = false), 2000)
}

function onKeydown(e) {
  if (e.key === 'Escape') closeDetail()
}

watch(selected, (val) => {
  document.body.style.overflow = val ? 'hidden' : ''
})

onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.get('q')) query.value = params.get('q')
    const res = await fetch(withBase('catalog.json'))
    if (!res.ok) throw new Error('无法加载动作目录 catalog.json')
    const data = await res.json()
    items.value = data.items || []
    typeMeta.value = data.types || {}
    categoryMeta.value = data.categories || { script: { label: '脚本' }, site: { label: '网站' } }
  } catch (e) {
    error.value = e.message || '目录加载失败'
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
  clearTimeout(copyTimer.value)
})
</script>

<template>
  <div class="lib">
    <div class="lib-toolbar">
      <div class="lib-search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input v-model="query" type="search" placeholder="搜索动作名称、简介、标签或作者…" aria-label="搜索动作" />
      </div>
      <div class="lib-count">{{ filtered.length }} 个动作</div>
    </div>

    <div class="cat-tabs" role="tablist" aria-label="动作分类">
      <button class="cat-tab" :class="{ active: activeCategory === 'all' }" role="tab" :aria-selected="activeCategory === 'all'" @click="activeCategory = 'all'">
        <span class="cat-icon">⌘</span>
        <span class="cat-body">
          <strong>全部</strong>
          <small>所有分享内容</small>
        </span>
        <span class="cat-count">{{ items.length }}</span>
      </button>

      <button
        v-for="c in categoryTabs"
        :key="c.key"
        class="cat-tab"
        :class="{ active: activeCategory === c.key }"
        role="tab"
        :aria-selected="activeCategory === c.key"
        @click="activeCategory = c.key"
      >
        <span class="cat-icon">
          <svg v-if="c.key === 'script'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m8 9-4 3 4 3M16 9l4 3-4 3M13 5l-2 14" /></svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></svg>
        </span>
        <span class="cat-body">
          <strong>{{ c.label }}</strong>
          <small>{{ c.description }}</small>
        </span>
        <span class="cat-count">{{ c.count }}</span>
      </button>
    </div>

    <div class="lib-filters">
      <div v-if="allTags.length" class="lib-tags">
        <button class="tag" :class="{ active: activeTag === '' }" @click="activeTag = ''">全部标签</button>
        <button
          v-for="tag in allTags"
          :key="tag"
          class="tag"
          :class="{ active: activeTag === tag }"
          @click="activeTag = activeTag === tag ? '' : tag"
        >
          # {{ tag }}
        </button>
      </div>
    </div>

    <div v-if="installNotice" class="install-notice" role="status">
      <div>
        <strong>已尝试唤起 RustyText 安装「{{ installNotice.name }}」</strong>
        <p>
          如果浏览器询问是否打开应用，请点击允许。RustyText（v0.5.3 及以上）会下载动作包并打开设置页的导入预览，
          核对后点击「应用到当前配置并保存」即可生效（不会覆盖你的触发与界面设置）。若未唤起或版本较旧，请
          <a :href="base" target="_blank" rel="noopener">下载最新版 RustyText</a>，或点击「预览下载」保存 JSON 后手动导入。
        </p>
      </div>
      <button class="notice-close" aria-label="关闭提示" @click="dismissInstallNotice">✕</button>
    </div>

    <div v-if="loading" class="lib-empty">正在加载动作目录…</div>
    <div v-else-if="error" class="lib-empty lib-empty--err">{{ error }}</div>
    <div v-else-if="!filtered.length" class="lib-empty">
      没有找到匹配的动作。试试清空筛选条件，或到
      <a :href="withBase('guide.html#投稿动作')" style="margin: 0 4px">投稿动作</a> 分享你的第一个脚本。
    </div>

    <div v-else class="lib-grid">
      <article v-for="it in filtered" :key="it.id" class="rt-card rt-card--hover act-card">
        <div class="act-head">
          <h3>{{ it.name }}</h3>
          <span class="rt-pill rt-pill--neutral">v{{ it.version }}</span>
        </div>

        <div class="act-badges">
          <span class="rt-pill" :class="{ 'rt-pill--warm': it.category === 'site' }">
            {{ categoryMeta[it.category]?.label || it.category }}
          </span>
          <template v-if="it.langs && it.langs.length">
            <span v-for="l in it.langs" :key="l" class="rt-pill rt-pill--neutral">{{ langLabel(l) }}</span>
          </template>
          <span v-else class="rt-pill rt-pill--neutral">{{ typeMeta.searchers?.label || '网页搜索' }}</span>
          <span class="muted">共 {{ it.itemCount }} 条配置</span>
        </div>

        <p class="act-desc">{{ it.description }}</p>

        <div class="act-meta">
          <span>@{{ it.author }}</span>
          <span v-if="it.updated">{{ it.updated }}</span>
        </div>

        <div v-if="it.tags?.length" class="act-tags">
          <span v-for="tag in it.tags" :key="tag">#{{ tag }}</span>
        </div>

        <div class="act-actions">
          <button class="rt-btn rt-btn--primary rt-btn--sm" title="通过 rustytext:// 协议唤起本机 RustyText 安装" @click="openInApp(it)">
            打开应用安装
          </button>
          <button class="rt-btn rt-btn--ghost rt-btn--sm" @click="openDetail(it)">
            预览下载
          </button>
        </div>
      </article>
    </div>

    <Teleport to="body">
      <div v-if="selected" class="rt-modal-mask" @click.self="closeDetail">
        <div class="rt-modal" role="dialog" aria-modal="true" :aria-label="selected.name">
          <div class="modal-top">
            <div>
              <h2>{{ selected.name }}</h2>
              <div class="modal-sub">
                <span>分类：{{ categoryMeta[selected.category]?.label || selected.category }}</span>
                <span>版本 v{{ selected.version }}</span>
                <span>作者 @{{ selected.author }}</span>
                <span v-if="selected.updated">更新 {{ selected.updated }}</span>
              </div>
            </div>
            <button class="modal-close" aria-label="关闭" @click="closeDetail">✕</button>
          </div>

          <div class="modal-body">
            <p class="modal-desc">{{ selected.description }}</p>

            <div class="modal-steps">
              <strong>导入方法：</strong>下载 JSON 后，打开 RustyText 设置页右上角的「导入」选择该文件即可合并；再到对应自定义列表确认，并在快捷方式规则中绑定使用。
            </div>

            <template v-if="selected.detail">
              <h4>说明</h4>
              <pre class="detail-text">{{ selected.detail }}</pre>
            </template>

            <h4>配置预览（已脱敏校验，schemaVersion: 1）</h4>
            <pre class="json-view">{{ jsonLoading ? '加载中…' : detailJson }}</pre>
          </div>

          <div class="modal-foot">
            <a class="rt-btn rt-btn--primary" :href="withBase(selected.packageUrl)" :download="`${selected.slug}.json`">
              下载 JSON 文件
            </a>
            <button class="rt-btn rt-btn--ghost" :disabled="!detailJson || jsonLoading" @click="copyConfig">
              {{ copied ? '已复制到剪贴板' : '复制配置 JSON' }}
            </button>
            <button class="rt-btn rt-btn--ghost" style="margin-left: auto" @click="closeDetail">关闭</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.lib {
  margin-top: 12px;
}

.lib-toolbar {
  display: flex;
  gap: 16px;
  align-items: center;
}

.lib-search {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  height: 44px;
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-3);
}

.lib-search:focus-within {
  border-color: var(--vp-c-brand-1);
}

.lib-search input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.lib-count {
  font-size: 13px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.cat-tabs {
  margin: 22px 0 18px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.cat-tab {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  text-align: left;
  border-radius: 14px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease;
}

.cat-tab:hover {
  border-color: var(--vp-c-brand-1);
}

.cat-tab.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.cat-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1);
  font-size: 18px;
  font-weight: 700;
}

.cat-tab.active .cat-icon {
  background: var(--vp-c-brand-1);
  color: #fff;
}

.cat-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.cat-body strong {
  font-size: 15px;
}

.cat-body small {
  font-size: 12px;
  color: var(--vp-c-text-3);
  line-height: 1.4;
}

.cat-count {
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.cat-tab.active .cat-count {
  background: var(--vp-c-brand-1);
  color: #fff;
}

.lib-filters {
  margin: 0 0 22px;
  display: grid;
  gap: 12px;
}

@media (max-width: 700px) {
  .cat-tabs {
    grid-template-columns: 1fr;
  }
}

.lib-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 3px 10px;
  border-radius: 6px;
  border: none;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.tag.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.lib-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 18px;
}

.lib-empty {
  padding: 56px 20px;
  text-align: center;
  color: var(--vp-c-text-2);
  border: 1px dashed var(--vp-c-border);
  border-radius: 14px;
}

.lib-empty--err {
  color: var(--vp-c-danger-1);
}

.act-card {
  display: flex;
  flex-direction: column;
}

.act-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.act-head h3 {
  margin: 0;
  font-size: 17px;
  line-height: 1.4;
  border: none;
  padding: 0;
}

.act-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.muted {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.act-desc {
  margin: 12px 0 14px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
  flex: 1;
}

.act-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.act-tags {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  color: var(--vp-c-brand-1);
}

.act-actions {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--vp-c-divider);
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.modal-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px 24px 14px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.modal-top h2 {
  margin: 0 0 6px;
  font-size: 20px;
}

.modal-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.modal-close {
  border: none;
  background: var(--vp-c-bg-soft);
  width: 30px;
  height: 30px;
  border-radius: 8px;
  cursor: pointer;
  color: var(--vp-c-text-2);
}

.modal-body {
  padding: 16px 24px;
  overflow-y: auto;
}

.modal-desc {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--vp-c-text-2);
  line-height: 1.7;
}

.modal-steps {
  font-size: 13px;
  line-height: 1.65;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  padding: 10px 14px;
  border-radius: 10px;
  margin-bottom: 14px;
}

.modal-body h4 {
  margin: 14px 0 8px;
  font-size: 14px;
}

.detail-text {
  margin: 0;
  padding: 12px 14px;
  background: var(--vp-c-bg-soft);
  border-radius: 10px;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  font-family: inherit;
  color: var(--vp-c-text-1);
}

.modal-foot {
  padding: 14px 24px;
  border-top: 1px solid var(--vp-c-divider);
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.install-notice {
  margin: -6px 0 20px;
  padding: 12px 16px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.65;
}

.install-notice p {
  margin: 4px 0 0;
  color: var(--vp-c-text-2);
}

.install-notice a {
  margin: 0 4px;
}

.notice-close {
  border: none;
  background: transparent;
  color: var(--vp-c-text-3);
  cursor: pointer;
  font-size: 14px;
}

/* ---------- Paper theme overrides ---------- */
.lib-search {
  height: 42px;
  border-radius: 4px;
  background: var(--paper-card);
  border-color: var(--paper-border);
  box-shadow: var(--paper-shadow);
  color: var(--paper-text-2);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.lib-search:focus-within {
  border-color: var(--paper-accent);
  box-shadow: 0 0 0 2px var(--paper-accent-soft), var(--paper-shadow);
}

.lib-search input:focus-visible {
  outline: none;
}

.cat-tab {
  border-radius: 4px;
  background: var(--paper-card);
  border-color: var(--paper-border);
  box-shadow: var(--paper-shadow);
  transition: transform 0.18s ease, border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
}

.cat-tab:hover {
  transform: translateY(-2px);
  border-color: var(--paper-accent);
  box-shadow: var(--paper-shadow-hover);
}

.cat-tab.active {
  background: var(--paper-accent-soft);
  border-color: var(--paper-accent);
}

.cat-icon {
  border-radius: 4px;
  background: var(--paper-sunken);
  color: var(--paper-accent-text);
}

.cat-tab.active .cat-icon {
  background: var(--paper-accent);
  color: var(--paper-on-accent);
}

.cat-count {
  border-radius: 4px;
  background: var(--paper-sunken);
  color: var(--paper-text-2);
}

.cat-tab.active .cat-count {
  background: var(--paper-sunken);
  color: var(--paper-accent-text);
}

.tag {
  border-radius: 4px;
  border: 1px solid var(--paper-border);
  background: var(--paper-card);
  color: var(--paper-text-2);
  transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
}

.tag:hover {
  border-color: var(--paper-accent);
  color: var(--paper-accent-text);
}

.tag.active {
  background: var(--paper-accent);
  border-color: var(--paper-accent);
  color: var(--paper-on-accent);
}

.lib-grid {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
}

.lib-empty {
  border-radius: 4px;
  background: var(--paper-card);
  border-color: var(--paper-border);
}

.act-head h3 {
  font-family: var(--paper-font-serif);
}

.act-tags {
  color: var(--paper-accent-text);
}

.act-actions {
  border-top: 1px dashed var(--vp-c-divider);
}

.install-notice {
  border-radius: 4px;
  border-color: var(--paper-accent);
  background: var(--paper-card);
  box-shadow: var(--paper-shadow);
}

.install-notice a {
  color: var(--paper-accent-text);
}

.modal-top {
  border-bottom: 1px dashed var(--vp-c-divider);
}

.modal-top h2,
.modal-body h4 {
  font-family: var(--paper-font-serif);
}

.modal-close {
  border-radius: 4px;
  background: var(--paper-sunken);
  color: var(--paper-text-2);
}

.modal-close:hover {
  background: var(--paper-accent-soft);
  color: var(--paper-accent-text);
}

.modal-steps {
  border-radius: 4px;
  background: var(--paper-accent-soft);
  border: 1px solid var(--paper-accent-soft);
  color: var(--paper-text);
}

.detail-text {
  border-radius: 4px;
  background: var(--paper-code-bg);
  border: 1px solid var(--paper-border);
  color: var(--paper-text);
}

.modal-foot {
  border-top: 1px dashed var(--vp-c-divider);
}

@media (prefers-reduced-motion: reduce) {
  .cat-tab:hover {
    transform: none;
  }
}
</style>
