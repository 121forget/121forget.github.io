<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ToolbarDemo from './ToolbarDemo.vue'

const base = import.meta.env.BASE_URL
const withBase = (p) => (base.endsWith('/') ? base : base + '/') + String(p).replace(/^\//, '')

const REPO = '121forget/RustyText'
const RELEASES_URL = `https://github.com/${REPO}/releases`
const NETDISK_URL = 'https://pan.quark.cn/s/b55b58bbf7a1?pwd=XYv9'
const NETDISK_PWD = 'XYv9'

const netdiskCopied = ref(false)
let netdiskCopyTimer = null

async function copyNetdiskPwd() {
  try {
    await navigator.clipboard.writeText(NETDISK_PWD)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = NETDISK_PWD
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  netdiskCopied.value = true
  clearTimeout(netdiskCopyTimer)
  netdiskCopyTimer = setTimeout(() => (netdiskCopied.value = false), 2000)
}

onBeforeUnmount(() => clearTimeout(netdiskCopyTimer))

const version = ref('0.6.1')
const tag = ref('v0.6.1')
const publishedAt = ref('2026-12-30')
const assetSize = ref(24438385)
const downloadUrl = ref(`https://github.com/${REPO}/releases/download/v0.6.1/RustyText-0.6.1-setup.exe`)
const loadingRelease = ref(true)

const sizeText = computed(() => `${(assetSize.value / 1024 / 1024).toFixed(1)} MB`)

const features = [
  {
    title: '原生轻量',
    desc: '后台托盘由 Rust + Win32 原生实现，关闭设置页后界面资源立即释放，日常驻留内存实测约 5 MB。'
  },
  {
    title: '识别与动作自由组合',
    desc: '鼠标拖拽、双击、三击、Shift + 点击、长按和自定义快捷键分别绑定规则，配合正则、JS 判定或分类模型精确匹配文本。'
  },
  {
    title: '丰富的内置与扩展能力',
    desc: '内置翻译、命名转换、正则、LaTeX 转 OMML、网页搜索（可指定浏览器）、应用跳转、Python / PowerShell / JS 脚本、AI 对话与动作组。'
  },
  {
    title: '不打扰的使用体验',
    desc: '进入游戏、视频或演示等全屏场景自动暂停划词；支持长按粘贴、黑名单应用排除和结果弹窗直接编辑重跑。'
  },
  {
    title: '数据独立，密钥安全',
    desc: '拥有独立的配置与数据目录；API 密钥使用 Windows DPAPI 加密保存，导出与分享配置默认不含密钥。'
  },
  {
    title: '高度可定制',
    desc: '工具栏大小支持连续百分比缩放，按钮与托盘图标可自定义，支持深色 / 浅色主题切换与第三方扩展包。'
  }
]

function onCardMove(event) {
  if (event.pointerType === 'touch') return
  const card = event.currentTarget
  const rect = card.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const nx = (x / rect.width - 0.5) * 2
  const ny = (y / rect.height - 0.5) * 2
  card.style.setProperty('--mx', `${x.toFixed(1)}px`)
  card.style.setProperty('--my', `${y.toFixed(1)}px`)
  card.style.setProperty('--rx', `${(-ny * 3.2).toFixed(2)}deg`)
  card.style.setProperty('--ry', `${(nx * 3.8).toFixed(2)}deg`)
}

function onCardLeave(event) {
  const card = event.currentTarget
  card.style.setProperty('--rx', '0deg')
  card.style.setProperty('--ry', '0deg')
}

function onHeroMove(event) {
  if (event.pointerType === 'touch') return
  const card = event.currentTarget
  const rect = card.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const nx = (x / rect.width - 0.5) * 2
  const ny = (y / rect.height - 0.5) * 2
  card.style.setProperty('--mx', `${x.toFixed(1)}px`)
  card.style.setProperty('--my', `${y.toFixed(1)}px`)
  card.style.setProperty('--rx', `${(-ny * 1.8).toFixed(2)}deg`)
  card.style.setProperty('--ry', `${(nx * 2.2).toFixed(2)}deg`)
  card.style.setProperty('--doc-x', `${(nx * 6).toFixed(2)}px`)
  card.style.setProperty('--doc-y', `${(ny * 5).toFixed(2)}px`)
}

function onHeroLeave(event) {
  const card = event.currentTarget
  card.style.setProperty('--rx', '0deg')
  card.style.setProperty('--ry', '0deg')
  card.style.setProperty('--doc-x', '0px')
  card.style.setProperty('--doc-y', '0px')
}

function applyRelease(r) {
  if (!r || !r.tag || !r.downloadUrl) return
  tag.value = r.tag
  version.value = r.version || String(r.tag).replace(/^v/, '')
  publishedAt.value = r.publishedAt || publishedAt.value
  if (r.size) assetSize.value = r.size
  downloadUrl.value = r.downloadUrl
}

onMounted(async () => {
  try {
    const localRes = await fetch(withBase('release.json'), { cache: 'no-cache' })
    if (localRes.ok) applyRelease(await localRes.json())
  } catch {
    // 继续使用页面内置初始值
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' }
    })
    if (!res.ok) return
    const data = await res.json()
    const exe = (data.assets || []).find((a) => /-setup\.exe$/i.test(a.name)) || (data.assets || []).find((a) => a.name.endsWith('.exe'))
    if (data.tag_name && exe) {
      applyRelease({
        tag: data.tag_name,
        version: data.tag_name.replace(/^v/, ''),
        publishedAt: (data.published_at || '').slice(0, 10),
        size: exe.size,
        downloadUrl: exe.browser_download_url
      })
    }
  } catch {
    // 接口限流或网络受限时保留本地 release.json 结果
  } finally {
    loadingRelease.value = false
  }
})
</script>

<template>
  <div class="dl-wrap">
    <section class="hero">
      <div class="hero-text">
        <div class="hero-badge">
          <span class="dot"></span>
          Windows 原生划词工具栏 · 开源免费
        </div>
        <h1>RustyText</h1>
        <p class="hero-slogan">轻量 · 低内存 · 划词动作自由组合</p>
        <p class="hero-sub">
          基于 Rust 与 Win32 原生实现的划词工具栏。划选文字即可快速翻译、搜索、转换文本或执行自定义脚本与 AI 动作；日常后台驻留内存仅约 5 MB。
        </p>

        <div class="hero-btns">
          <a class="rt-btn rt-btn--primary dl-btn" :href="downloadUrl">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" /></svg>
            下载 Windows 安装包
          </a>
          <a class="rt-btn rt-btn--ghost" :href="NETDISK_URL" target="_blank" rel="noopener">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a5 5 0 0 1-.9-9.9 6 6 0 0 1 11.6-1.1A4.5 4.5 0 0 1 17.5 18H7Z" /><path d="M12 12v6m0 0 2.5-2.5M12 18l-2.5-2.5" /></svg>
            夸克网盘下载
          </a>
          <a class="rt-btn rt-btn--ghost" :href="RELEASES_URL" target="_blank" rel="noopener">GitHub Releases</a>
        </div>

        <div class="netdisk-tip">
          <span>夸克网盘提取码：<code>{{ NETDISK_PWD }}</code></span>
          <button type="button" class="netdisk-copy" @click="copyNetdiskPwd">
            {{ netdiskCopied ? '已复制' : '复制提取码' }}
          </button>
          <span class="netdisk-hint">GitHub 直连较慢时，可改用网盘下载</span>
        </div>

        <div class="dl-meta">
          <span>版本 <strong>{{ tag }}</strong></span>
          <span>大小 {{ sizeText }}</span>
          <span>更新于 {{ publishedAt }}</span>
          <span>Windows 10 / 11 · x64</span>
        </div>
      </div>

      <div class="hero-visual" @pointermove="onHeroMove" @pointerleave="onHeroLeave">
        <div class="doc-window">
          <div class="doc-bar">
            <span class="doc-dot"></span>
            <span class="doc-dot"></span>
            <span class="doc-dot"></span>
            <span class="doc-name">notes.md</span>
          </div>
          <div class="doc-body">
            <p>划词工具让高频操作不再需要打开新窗口。</p>
            <p class="sel-line"><mark>RustyText stays lightweight and out of your way.</mark></p>
            <p>选中文字后，工具栏会立即出现在选区下方。</p>
          </div>
        </div>
        <ToolbarDemo />
      </div>
    </section>

    <section class="sec">
      <h2 class="sec-title">为什么选 RustyText</h2>
      <div class="feat-grid">
        <div
          v-for="feat in features"
          :key="feat.title"
          class="rt-card feat-card"
          @pointermove="onCardMove"
          @pointerleave="onCardLeave"
        >
          <h3>{{ feat.title }}</h3>
          <p>{{ feat.desc }}</p>
        </div>
      </div>
    </section>

    <section class="sec install-steps">
      <div class="rt-card install-card">
        <div class="install-head">
          <div>
            <h2>安装与首次运行</h2>
            <p>只需三步即可开始划词。安装或升级不会覆盖你的个人配置。</p>
          </div>
          <a class="rt-btn rt-btn--ghost rt-btn--sm" :href="withBase('guide.html')">查看完整使用指南</a>
        </div>
        <div class="install-grid">
          <div class="i-step">
            <span class="num">1</span>
            <strong>运行安装程序</strong>
            <p>双击下载的 <code>RustyText-{{ version }}-setup.exe</code>。首次安装会询问是否添加预设规则，推荐选择添加。</p>
          </div>
          <div class="i-step">
            <span class="num">2</span>
            <strong>打开设置</strong>
            <p>安装后自动在系统托盘驻留，右键托盘图标选择「打开设置」，配置触发方式、动作和服务凭证。</p>
          </div>
          <div class="i-step">
            <span class="num">3</span>
            <strong>开始划词</strong>
            <p>在浏览器或编辑器里划选文字，点击工具栏按钮即可执行动作。也可以到动作库安装现成脚本。</p>
          </div>
        </div>
      </div>
    </section>

    <section class="action-banner rt-card">
      <div>
        <span class="rt-pill">社区动作库</span>
        <h3>直接拿来用的脚本与网站快捷动作</h3>
        <p>精选文本处理脚本和常用网站搜索直达配置，支持打开应用安装或下载 JSON 手动导入。</p>
      </div>
      <a class="rt-btn rt-btn--primary" :href="withBase('actions.html')">进入动作库</a>
    </section>

    <section class="action-banner rt-card">
      <div>
        <span class="rt-pill">应用扩展</span>
        <h3>按需拓展 RustyText 的能力</h3>
        <p>在线安装「跳到编辑器」等官方扩展，或制作纯数据的本地 .rtxext 声明包，安全边界清晰。</p>
      </div>
      <a class="rt-btn rt-btn--ghost" :href="withBase('extensions.html')">查看扩展页</a>
    </section>
  </div>
</template>

<style scoped>
.dl-wrap {
  max-width: 1120px;
  margin: 0 auto;
  padding: 40px 24px 88px;
}

.hero {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 40px;
  align-items: center;
  padding: 20px 0 40px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 12.5px;
  font-weight: 600;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
}

.hero h1 {
  margin: 20px 0 6px;
  font-size: 52px;
  line-height: 1.1;
  letter-spacing: -0.03em;
  font-weight: 800;
  border: none;
  padding: 0;
}

.hero-slogan {
  margin: 0 0 16px;
  font-size: 21px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.hero-sub {
  font-size: 15.5px;
  line-height: 1.8;
  color: var(--vp-c-text-2);
  max-width: 560px;
  margin: 0 0 28px;
}

.hero-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.dl-btn {
  padding: 12px 26px;
  font-size: 15px;
}

.dl-meta {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 12.5px;
  color: var(--vp-c-text-3);
}

.netdisk-tip {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.netdisk-tip code {
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--paper-sunken);
  border: 1px solid var(--paper-border);
  color: var(--paper-accent-text);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.netdisk-copy {
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid var(--paper-border);
  background: var(--paper-card);
  color: var(--paper-text-2);
  font-size: 12px;
  line-height: 1.5;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.netdisk-copy:hover {
  border-color: var(--paper-accent);
  color: var(--paper-accent-text);
  background: var(--paper-sunken);
}

.netdisk-hint {
  color: var(--vp-c-text-3);
}

.hero-text,
.hero-visual {
  min-width: 0;
}

.hero-visual {
  --mx: 50%;
  --my: 0px;
  --rx: 0deg;
  --ry: 0deg;
  --doc-x: 0px;
  --doc-y: 0px;
  position: relative;
  isolation: isolate;
  min-height: 280px;
  border-radius: 22px;
  background:
    radial-gradient(circle at 80% 20%, rgba(217, 72, 15, 0.14), transparent 55%),
    radial-gradient(circle at 20% 80%, rgba(52, 88, 235, 0.16), transparent 60%),
    var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 28px 24px;
  transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry));
  transition:
    transform 0.22s ease-out,
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.hero-visual::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(
    300px circle at var(--mx) var(--my),
    var(--rt-card-glow),
    transparent 75%
  );
  opacity: 0;
  transition: opacity 0.35s ease;
}

.hero-visual::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  background: radial-gradient(
    220px circle at var(--mx) var(--my),
    var(--vp-c-brand-1),
    transparent 80%
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.hero-visual:hover,
.hero-visual:focus-within {
  z-index: 30;
}

.hero-visual:hover {
  border-color: var(--vp-c-brand-soft);
  box-shadow: 0 24px 48px -24px var(--rt-card-shadow);
}

.hero-visual:hover::before,
.hero-visual:hover::after {
  opacity: 1;
}

.hero-visual:hover .doc-window {
  border-color: var(--vp-c-brand-soft);
  box-shadow: 0 16px 34px -18px var(--rt-card-shadow);
}

.doc-window {
  position: relative;
  z-index: 1;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  box-shadow: 0 10px 28px -16px rgba(15, 23, 42, 0.2);
  overflow: hidden;
  transform: translate3d(var(--doc-x), var(--doc-y), 0);
  transition: transform 0.25s ease-out, border-color 0.25s ease, box-shadow 0.25s ease;
}

.hero-visual :deep(.rt-tb-demo) {
  position: relative;
  z-index: 1;
}

.sel-line mark {
  transition: box-shadow 0.25s ease, color 0.25s ease;
}

.hero-visual:hover .sel-line mark {
  box-shadow: 0 0 0 1px var(--vp-c-brand-soft);
}

@media (hover: none), (pointer: coarse) {
  .hero-visual,
  .doc-window {
    transform: none;
  }
  .hero-visual::after {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-visual,
  .doc-window {
    transform: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
}

.doc-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.doc-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--vp-c-divider);
}

.doc-name {
  margin-left: 8px;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}

.doc-body {
  padding: 14px 16px 16px;
  font-size: 13px;
  line-height: 1.8;
  color: var(--vp-c-text-2);
}

.doc-body p {
  margin: 0 0 8px;
}

.doc-body p:last-child {
  margin-bottom: 0;
}

.sel-line mark {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  padding: 2px 4px;
  border-radius: 4px;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}



.sec {
  margin-top: 28px;
}

.sec-title {
  font-size: 22px;
  border: none;
  padding: 0;
  margin: 0 0 16px;
}

.feat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.feat-grid h3 {
  margin: 0 0 8px;
  font-size: 16px;
  border: none;
  padding: 0;
}

.feat-grid p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.feat-card {
  --mx: 50%;
  --my: 0px;
  --rx: 0deg;
  --ry: 0deg;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  cursor: default;
  transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));
  transform-style: preserve-3d;
  transition:
    transform 0.2s ease-out,
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.feat-card::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(
    300px circle at var(--mx) var(--my),
    var(--rt-card-glow),
    transparent 75%
  );
  opacity: 0;
  transition: opacity 0.35s ease;
}

.feat-card::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  background: radial-gradient(
    200px circle at var(--mx) var(--my),
    var(--vp-c-brand-1),
    transparent 80%
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.feat-card h3 {
  transition: color 0.2s ease;
}

.feat-card:hover {
  border-color: var(--vp-c-brand-soft);
  box-shadow:
    0 22px 44px -22px var(--rt-card-shadow),
    0 6px 18px -10px var(--rt-card-shadow);
  transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(-4px);
}

.feat-card:hover::before,
.feat-card:hover::after {
  opacity: 1;
}

.feat-card:hover h3 {
  color: var(--vp-c-brand-1);
}

@media (hover: none), (pointer: coarse) {
  .feat-card,
  .feat-card:hover {
    transform: none;
  }
  .feat-card::after {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .feat-card,
  .feat-card:hover {
    transform: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
}

.install-card {
  padding: 26px;
}

.install-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.install-head h2 {
  margin: 0 0 6px;
  font-size: 21px;
  border: none;
  padding: 0;
}

.install-head p {
  margin: 0;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.install-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.i-step .num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 13px;
  font-weight: 700;
  margin-right: 8px;
  vertical-align: middle;
}

.i-step strong {
  font-size: 15px;
  vertical-align: middle;
}

.i-step p {
  margin: 10px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.action-banner {
  margin-top: 28px;
  padding: 26px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  background: linear-gradient(120deg, var(--vp-c-brand-soft), transparent 70%), var(--vp-c-bg);
}

.action-banner h3 {
  margin: 10px 0 6px;
  font-size: 20px;
  border: none;
  padding: 0;
}

.action-banner p {
  margin: 0;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .hero h1 {
    font-size: 40px;
  }
  .feat-grid,
  .install-grid {
    grid-template-columns: 1fr;
  }
}

/* ---------- Paper theme overrides ---------- */
.hero h1,
.sec-title,
.install-head h2,
.action-banner h3 {
  font-family: var(--paper-font-serif);
  letter-spacing: -0.01em;
}

.hero-slogan {
  color: var(--paper-accent-text);
}

.hero-badge {
  border-radius: 4px;
  background: var(--paper-card);
  color: var(--paper-accent-text);
  border: 1px solid var(--paper-border);
  box-shadow: var(--paper-shadow);
}

.hero-badge .dot {
  background: var(--paper-accent);
}

.hero-visual {
  background-color: var(--paper-card);
  background-image: var(--paper-crease-img);
  background-size: 320px 320px;
  border-color: var(--paper-border);
  border-radius: 4px;
  box-shadow: var(--paper-shadow);
  transform: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.hero-visual::before {
  background: radial-gradient(280px circle at var(--mx) var(--my), var(--rt-card-glow), transparent 75%);
}

.hero-visual::after {
  display: none;
}

.hero-visual:hover {
  transform: translateY(-2px);
  border-color: var(--paper-border);
  box-shadow: var(--paper-shadow-hover);
}

.hero-visual:hover .doc-window {
  border-color: var(--paper-border);
  box-shadow: 0 4px 14px -10px var(--rt-card-shadow);
}

.doc-window {
  border-radius: 4px;
  transform: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.doc-bar {
  border-bottom: 1px dashed var(--vp-c-divider);
}

.sel-line mark {
  background: var(--paper-accent-soft);
  color: var(--paper-accent-text);
}

.hero-visual:hover .sel-line mark {
  box-shadow: none;
}

.feat-card {
  overflow: visible;
  transform: none;
  box-shadow: var(--paper-shadow);
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.feat-card:hover {
  transform: translateY(-2px);
  border-color: var(--paper-border);
  box-shadow: var(--paper-shadow-hover);
}

.feat-card:hover h3 {
  color: var(--paper-accent-text);
}

.feat-card h3 {
  font-family: var(--paper-font-serif);
}

.feat-card::before {
  border-radius: inherit;
}

.feat-card::after {
  display: block;
  content: '';
  position: absolute;
  inset: auto;
  top: -14px;
  right: 28px;
  width: 22px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 0;
  box-shadow: none;
  background: var(--paper-clip-wire);
  -webkit-mask: var(--paper-clip) center / contain no-repeat;
  mask: var(--paper-clip) center / contain no-repeat;
  -webkit-mask-composite: source-over;
  mask-composite: add;
  opacity: 1;
  transform: rotate(10deg);
  filter: drop-shadow(0.8px 1.5px 1px rgba(35, 28, 18, 0.24));
  pointer-events: none;
  z-index: 3;
}

.install-card {
  position: relative;
}

.install-card::before {
  content: '';
  position: absolute;
  top: -10px;
  left: 50%;
  width: 86px;
  height: 18px;
  transform: translateX(-50%) rotate(-1deg);
  background: var(--paper-tape-bg);
  border-left: 1px dashed var(--paper-border);
  border-right: 1px dashed var(--paper-border);
  pointer-events: none;
}

.i-step .num {
  border-radius: 4px;
  background: var(--paper-accent-soft);
  color: var(--paper-accent-text);
  border: 1px solid var(--paper-border);
}

.action-banner {
  background-color: var(--paper-card);
  background-image: var(--paper-crease-img);
  background-size: 320px 320px;
}

@media (hover: none), (pointer: coarse) {
  .hero-visual:hover,
  .feat-card:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-visual:hover,
  .feat-card:hover {
    transform: none;
  }
}
</style>
