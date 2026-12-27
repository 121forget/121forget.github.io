<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const wrapSvg = (body) =>
  `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
const S = 'stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"'

const ICONS = {
  copy: wrapSvg(`<path d="M13 12.4316V7.8125C13 6.2592 14.2592 5 15.8125 5H40.1875C41.7408 5 43 6.2592 43 7.8125V32.1875C43 33.7408 41.7408 35 40.1875 35H35.5163" ${S}/><path d="M32.1875 13H7.8125C6.2592 13 5 14.2592 5 15.8125V40.1875C5 41.7408 6.2592 43 7.8125 43H32.1875C33.7408 43 35 41.7408 35 40.1875V15.8125C35 14.2592 33.7408 13 32.1875 13Z" ${S}/>`),
  search: wrapSvg(`<circle cx="21" cy="21" r="17" ${S}/><path d="M26.657 14.3431C25.2093 12.8954 23.2093 12 21.0001 12C18.791 12 16.791 12.8954 15.3433 14.3431M33.2216 33.2217L41.7069 41.707" ${S}/>`),
  translate: wrapSvg(`<path d="M6 10C6 8.89543 6.89543 8 8 8H24C25.1046 8 26 8.89543 26 10V26C26 27.1046 25.1046 28 24 28H15L9 34V28H8C6.89543 28 6 27.1046 6 26V10Z" ${S}/><path d="M11 16H21M16 22H21M30 19L36 36M35 19L42 36M31 27H39" ${S}/>`),
  explain: wrapSvg(`<path d="M17 34C17 31.7909 15.2091 30 13 30M31 34C31 31.7909 32.7909 30 35 30M17 34H31M19 38H29M24 8C17.3726 8 12 13.3726 12 20C12 24.4183 14.2 28.2 17 30V34C17 35.1046 17.8954 36 19 36H29C30.1046 36 31 35.1046 31 34V30C33.8 28.2 36 24.4183 36 20C36 13.3726 30.6274 8 24 8Z" ${S}/><path d="M20.5 18.5C20.5 16.6 22 15 24 15C26 15 27.5 16.4 27.5 18.2C27.5 19.8 26.3 20.7 24.7 21.6C24.3 21.9 24 22.3 24 23M24 27H24.01" ${S}/>`),
  ai: wrapSvg(`<path d="M44 7H4V37H19L24 42L29 37H44V7Z" ${S}/><path d="M14 16H20M14 24H16M29 14L36 28M28.9998 13.9998L21.9998 27.9998M24 24H34" ${S}/>`),
  text: wrapSvg(`<rect x="6" y="6" width="36" height="36" rx="3" ${S}/><path d="M16 19V16H32V19M22 34H26M24 18L24 34" ${S}/>`),
  case: wrapSvg(`<path d="M24 24C29.5056 24 33.9688 19.5228 33.9688 14C33.9688 8.47715 29.5056 4 24 4H11V24H24ZM28.0312 44C33.5368 44 38 39.5228 38 34C38 28.4772 33.5368 24 28.0312 24H11V44H28.0312Z" ${S}/>`),
  reverse: wrapSvg(`<rect x="4" y="12" width="40" height="30" rx="2.8" ${S}/><path d="M32 19V27M16 27V35M16 27C16 31.4183 19.5817 35 24 35C25.0609 35 26.0736 34.7935 27 34.4185M32 27C32 22.5817 28.4183 19 24 19C22.9391 19 21.9264 19.2065 21 19.5815" ${S}/>`),
  trim: wrapSvg(`<path d="M44 20H28V4M4 28H20V44" ${S}/>`),
  script: wrapSvg(`<path d="M16 13L4 25.4322L16 37M32 13L44 25.4322L32 37M28 4L21 44" ${S}/>`)
}

const GROUPS = {
  searchGroup: {
    items: [
      { label: '搜索', icon: 'search' },
      { label: '抖音', icon: 'search' },
      { label: '哔哩哔哩', icon: 'search' },
      { label: '百度地图', icon: 'search' },
      { label: 'Github', icon: 'search' }
    ]
  },
  textGroup: {
    items: [
      { label: '首字母大写', icon: 'case' },
      { label: '大写单词', icon: 'case' },
      { label: '小写单词', icon: 'case' },
      { label: '反转文本', icon: 'reverse' },
      { label: '去除左侧空白', icon: 'trim' },
      { label: '去除右侧空白', icon: 'trim' },
      { label: '减少行缩进', icon: 'script' },
      { label: '增加行缩进', icon: 'script' }
    ]
  }
}

const BUTTONS = [
  { id: 'copy', label: '复制', icon: 'copy' },
  { id: 'searchGroup', label: '搜索', icon: 'search', group: GROUPS.searchGroup },
  { id: 'translate', label: '翻译', icon: 'translate' },
  { id: 'explain', label: '解释', icon: 'explain' },
  { id: 'ask', label: '提问', icon: 'ai' },
  { id: 'textGroup', label: '文本处理', icon: 'text', group: GROUPS.textGroup }
]

const theme = ref('dark')
const openGroup = ref('')
const popupLeft = ref(0)
const popupTop = ref(0)
const pressedId = ref('')
const feedback = ref('点击「搜索」或「文本处理」可展开动作组')

const stageEl = ref(null)
const barEl = ref(null)

let pressTimer
let feedbackTimer

function toggleTheme(next) {
  theme.value = next
  closeGroup()
}

async function placePopup(triggerEl) {
  const stage = stageEl.value
  if (!stage || !triggerEl) return
  const sRect = stage.getBoundingClientRect()
  const bRect = triggerEl.getBoundingClientRect()
  popupLeft.value = Math.round(Math.max(0, bRect.left - sRect.left))
  popupTop.value = Math.round(bRect.bottom - sRect.top + 10)
  await nextTick()
  const pop = stage.querySelector('.rt-group-pop')
  const popWidth = pop ? pop.getBoundingClientRect().width : 190
  const maxLeft = Math.max(0, stage.clientWidth - popWidth - 2)
  popupLeft.value = Math.round(Math.min(popupLeft.value, maxLeft))
}

function onButtonClick(btn, event) {
  if (btn.group) {
    if (openGroup.value === btn.id) {
      closeGroup()
      return
    }
    openGroup.value = btn.id
    placePopup(event.currentTarget)
    flashFeedback(`已展开「${btn.label}」动作组（共 ${btn.group.items.length} 项）`)
  } else {
    closeGroup()
    flashFeedback(`已点击「${btn.label}」 · 演示模式，不实际执行动作`)
  }
}

function flashFeedback(text) {
  feedback.value = text
  clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(() => {
    feedback.value = '点击「搜索」或「文本处理」可展开动作组'
  }, 2800)
}

function onSubItemClick(item, event) {
  flashFeedback(`已点击子动作「${item.label}」 · 演示模式，不实际执行动作`)
  pressedId.value = item.label
  clearTimeout(pressTimer)
  pressTimer = setTimeout(() => { pressedId.value = '' }, 220)
  closeGroup()
}

function closeGroup() {
  openGroup.value = ''
}

function onDocPointerDown(e) {
  if (stageEl.value && !stageEl.value.contains(e.target)) closeGroup()
}
function onKeydown(e) {
  if (e.key === 'Escape') closeGroup()
}

onMounted(() => {
  theme.value = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  document.addEventListener('pointerdown', onDocPointerDown)
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', closeGroup)
})
onBeforeUnmount(() => {
  clearTimeout(pressTimer)
  clearTimeout(feedbackTimer)
  document.removeEventListener('pointerdown', onDocPointerDown)
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', closeGroup)
})

const activeGroup = computed(() => BUTTONS.find((b) => b.id === openGroup.value))
</script>

<template>
  <div class="rt-tb-demo">
    <div
      ref="stageEl"
      class="tb-stage"
      :class="theme === 'dark' ? 'tb-dark' : 'tb-light'"
      @pointerleave="pressedId = ''"
    >
      <div class="tb-scroll">
        <div ref="barEl" class="rt-native-bar" role="toolbar" aria-label="RustyText 划词工具栏预览">
          <button
            v-for="btn in BUTTONS"
            :key="btn.id"
            type="button"
            class="rt-tb-btn"
            :class="{ 'is-open': openGroup === btn.id }"
            :aria-expanded="btn.group ? openGroup === btn.id : undefined"
            @click="onButtonClick(btn, $event)"
          >
            <span class="rt-tb-ico" v-html="ICONS[btn.icon]"></span>
            <span class="rt-tb-label">{{ btn.label }}</span>
          </button>
        </div>
      </div>

      <Transition name="tb-pop">
        <div
          v-if="activeGroup"
          class="rt-group-pop"
          :style="{ left: popupLeft + 'px', top: popupTop + 'px' }"
          role="menu"
          :aria-label="activeGroup.label + ' 动作组'"
          @pointerdown.stop
        >
          <button
            v-for="item in activeGroup.group.items"
            :key="item.label"
            type="button"
            class="rt-pop-row"
            :class="{ 'is-flash': pressedId === item.label }"
            role="menuitem"
            @click="onSubItemClick(item, $event)"
          >
            <span class="rt-pop-ico" v-html="ICONS[item.icon]"></span>
            <span>{{ item.label }}</span>
          </button>
        </div>
      </Transition>
    </div>

    <div class="tb-theme-switch" role="group" aria-label="切换工具栏主题">
      <button
        type="button"
        class="tb-theme-btn"
        :class="{ active: theme === 'dark' }"
        :aria-pressed="theme === 'dark'"
        @click="toggleTheme('dark')"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>
        深色工具栏
      </button>
      <button
        type="button"
        class="tb-theme-btn"
        :class="{ active: theme === 'light' }"
        :aria-pressed="theme === 'light'"
        @click="toggleTheme('light')"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>
        浅色工具栏
      </button>
    </div>

    <p class="tb-live-tip" aria-live="polite">{{ feedback }}</p>
    <p class="tb-preset-note">以上为预设规则示例，实际工具栏按钮以你的规则配置为准</p>
  </div>
</template>

<style scoped>
.rt-tb-demo {
  min-width: 0;
}

.tb-stage {
  position: relative;
  min-width: 0;
  padding: 18px 0 16px;
}

.tb-scroll {
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 4px 2px;
}
.tb-scroll::-webkit-scrollbar {
  display: none;
}

.tb-dark {
  --n-bg: #1b1c1e;
  --n-border: #484848;
  --n-hover: #303030;
  --n-pressed: #424242;
  --n-text: #ededed;
  --n-text-hover: #ffffff;
}

.tb-light {
  --n-bg: #f8f9fb;
  --n-border: #dee2e8;
  --n-hover: #e8ecf5;
  --n-pressed: #d6def0;
  --n-text: #1f2937;
  --n-text-hover: #1f2544;
}

.rt-native-bar {
  width: max-content;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  background: var(--n-bg);
  border: 1px solid var(--n-border);
  border-radius: 12px;
  box-shadow: 0 14px 30px -14px rgba(0, 0, 0, 0.45);
  margin: 0 auto;
  transition: background-color 0.22s ease, border-color 0.22s ease;
}

.rt-tb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 32px;
  padding: 0 6px;
  border: none;
  border-radius: 11px;
  background: transparent;
  color: var(--n-text);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
}

.rt-tb-btn:hover,
.rt-tb-btn.is-open {
  background: var(--n-hover);
  color: var(--n-text-hover);
}

.rt-tb-btn:active {
  background: var(--n-pressed);
  transform: scale(0.96);
}

.rt-tb-ico {
  width: 16px;
  height: 16px;
  display: inline-flex;
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.rt-tb-btn:hover .rt-tb-ico {
  transform: scale(1.08);
}

.rt-tb-ico :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}

.rt-group-pop {
  position: absolute;
  z-index: 20;
  width: max-content;
  min-width: 176px;
  max-width: calc(100% - 8px);
  padding: 4px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: var(--n-bg);
  border: 1px solid var(--n-border);
  border-radius: 12px;
  box-shadow: 0 18px 36px -14px rgba(0, 0, 0, 0.42);
}

.rt-pop-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--n-text);
  font-family: inherit;
  font-size: 12.5px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.rt-pop-row:hover {
  background: var(--n-hover);
  color: var(--n-text-hover);
}

.rt-pop-row:active,
.rt-pop-row.is-flash {
  background: var(--n-pressed);
  color: var(--n-text-hover);
}

.rt-pop-ico {
  width: 17px;
  height: 17px;
  display: inline-flex;
  flex-shrink: 0;
}

.rt-pop-ico :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}

.tb-pop-enter-active,
.tb-pop-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}
.tb-pop-enter-from,
.tb-pop-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

.tb-theme-switch {
  display: flex;
  justify-content: center;
  gap: 4px;
  width: fit-content;
  margin: 4px auto 0;
  padding: 3px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
}

.tb-theme-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 13px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.tb-theme-btn:hover {
  color: var(--vp-c-brand-1);
}

.tb-theme-btn.active {
  background: var(--vp-c-brand-1);
  color: #fff;
}

.tb-live-tip {
  margin: 10px 0 0;
  min-height: 20px;
  text-align: center;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.tb-preset-note {
  margin: 4px 0 0;
  text-align: center;
  font-size: 11px;
  line-height: 1.5;
  color: var(--vp-c-text-3);
  opacity: 0.85;
}

/* ---------- Paper theme overrides (switcher shell only; bar keeps native palette) ---------- */
.tb-theme-switch {
  border-radius: 4px;
  background: var(--paper-card);
  border-color: var(--paper-border);
  box-shadow: var(--paper-shadow);
}

.tb-theme-btn {
  border-radius: 3px;
  color: var(--paper-text-2);
  transition: background-color 0.18s ease, color 0.18s ease;
}

.tb-theme-btn:hover {
  color: var(--paper-accent-text);
  background: var(--paper-sunken);
}

.tb-theme-btn.active,
.tb-theme-btn.active:hover {
  background: var(--paper-accent);
  color: var(--paper-on-accent);
}

.tb-live-tip,
.tb-preset-note {
  color: var(--paper-text-2);
}

.tb-preset-note {
  opacity: 1;
}
</style>
