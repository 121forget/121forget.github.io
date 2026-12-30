<script setup>
import { onBeforeUnmount, ref } from 'vue'

const base = import.meta.env.BASE_URL
const withBase = (p) => (base.endsWith('/') ? base : base + '/') + String(p).replace(/^\//, '')

const GROUP_NUMBER = '1139667225'
const open = ref(false)
const copied = ref(false)
let copyTimer = null

function showContact() {
  open.value = true
  copied.value = false
}

function close() {
  open.value = false
}

async function copyGroup() {
  try {
    await navigator.clipboard.writeText(GROUP_NUMBER)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = GROUP_NUMBER
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copied.value = true
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => (copied.value = false), 2000)
}

onBeforeUnmount(() => clearTimeout(copyTimer))
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <p class="message">免费开源（GPL-3.0）· 动作版权归原作者所有</p>
      <button type="button" class="rt-contact-trigger" @click="showContact">联系我们</button>
      <p class="copyright">RustyText</p>
    </div>

    <div v-if="open" class="rt-modal-mask contact-mask" @click.self="close">
      <div class="rt-modal contact-modal" role="dialog" aria-modal="true" aria-label="联系我们">
        <div class="contact-head">
          <div>
            <span class="rt-pill">联系我们</span>
            <h2>加入 RustyText 体验交流群</h2>
            <p>扫码进群，或点击群号直接复制。</p>
          </div>
          <button class="contact-close" type="button" aria-label="关闭" @click="close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <div class="contact-body">
          <div class="qr-frame">
            <img :src="withBase('qq-group.png')" alt="RustyText 体验交流群 QQ 群二维码" />
          </div>

          <button class="group-copy" type="button" :title="`点击复制群号 ${GROUP_NUMBER}`" @click="copyGroup">
            <span class="group-label">QQ 群号</span>
            <strong class="group-number">{{ GROUP_NUMBER }}</strong>
            <span class="group-action">{{ copied ? '已复制' : '点击复制' }}</span>
          </button>
          <p class="contact-tip">点击群号即可复制到剪贴板，也可保存二维码在 QQ 中扫码加入。</p>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  position: relative;
  z-index: var(--vp-z-index-footer);
  border-top: 1px solid var(--vp-c-gutter);
  padding: 32px 24px;
  background-color: var(--vp-c-bg);
}

.container {
  margin: 0 auto;
  max-width: var(--vp-layout-max-width);
  text-align: center;
}

.message,
.copyright {
  margin: 0;
  line-height: 24px;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.rt-contact-trigger {
  display: inline-block;
  margin: 4px 0;
  padding: 2px 2px 3px;
  border: none;
  border-bottom: 1px dashed var(--paper-accent);
  background: transparent;
  color: var(--paper-accent-text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 22px;
  cursor: pointer;
  transition: color 0.18s ease, border-color 0.18s ease;
}

.rt-contact-trigger:hover {
  color: var(--paper-accent-hover);
  border-bottom-color: var(--paper-accent-hover);
}

.contact-mask {
  z-index: 300;
}

.contact-modal {
  width: min(460px, 100%);
}

.contact-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px 14px;
  border-bottom: 1px dashed var(--vp-c-divider);
}

.contact-head h2 {
  margin: 10px 0 4px;
  font-size: 20px;
  font-family: var(--paper-font-serif);
  border: none;
  padding: 0;
  line-height: 1.35;
}

.contact-head p {
  margin: 0;
  font-size: 13px;
  color: var(--paper-text-2);
}

.contact-close {
  flex: none;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 4px;
  border: 1px solid var(--paper-border);
  background: var(--paper-sunken);
  color: var(--paper-text-2);
  cursor: pointer;
  transition: color 0.18s ease, border-color 0.18s ease;
}

.contact-close:hover {
  color: var(--paper-accent-text);
  border-color: var(--paper-accent);
}

.contact-body {
  padding: 18px 24px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.qr-frame {
  width: 100%;
  max-width: 300px;
  max-height: 52vh;
  display: grid;
  place-items: center;
  padding: 8px;
  border-radius: 4px;
  border: 1px solid var(--paper-border);
  background: var(--paper-code-bg);
  overflow: hidden;
}

.qr-frame img {
  display: block;
  max-width: 100%;
  max-height: 50vh;
  object-fit: contain;
}

.group-copy {
  width: 100%;
  max-width: 300px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 4px;
  border: 1px solid var(--paper-border);
  background: var(--paper-card);
  color: var(--paper-text);
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease;
}

.group-copy:hover {
  border-color: var(--paper-accent);
  background: var(--paper-sunken);
  transform: translateY(-1px);
}

.group-label {
  font-size: 12.5px;
  color: var(--paper-text-2);
}

.group-number {
  font-family: var(--vp-font-family-mono);
  font-size: 16px;
  letter-spacing: 0.04em;
  color: var(--paper-text);
}

.group-action {
  font-size: 12px;
  font-weight: 600;
  color: var(--paper-accent-text);
  background: var(--paper-accent-soft);
  border: 1px solid var(--paper-border);
  border-radius: 4px;
  padding: 2px 8px;
  white-space: nowrap;
}

.contact-tip {
  margin: 0;
  font-size: 12px;
  color: var(--paper-text-2);
  text-align: center;
  line-height: 1.6;
}

@media (min-width: 768px) {
  .site-footer {
    padding: 32px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .group-copy:hover {
    transform: none;
  }
}
</style>
