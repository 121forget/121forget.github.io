import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'RustyText',
  description: 'RustyText — Windows 原生划词工具栏：轻量、低内存。下载安装、使用指南与社区动作库。',
  cleanUrls: true,
  base: process.env.VITEPRESS_BASE || '/',
  head: [
    ['link', { rel: 'icon', href: '/icon.png' }],
    ['meta', { name: 'theme-color', content: '#F4EFE6' }]
  ],
  themeConfig: {
    logo: '/icon.png',
    siteTitle: 'RustyText',
    nav: [
      { text: '首页', link: '/' },
      { text: '动作库', link: '/actions' },
      { text: '扩展', link: '/extensions' },
      { text: '指南', link: '/guide' }
    ],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            noResultsText: '没有找到相关内容',
            resetButtonTitle: '清除搜索条件',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    },
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一页', next: '下一页' },
    lastUpdated: { text: '最近更新' },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/121forget/RustyText' }
    ],
    footer: {
      message: '免费开源（GPL-3.0）· 动作版权归原作者所有',
      copyright: 'RustyText'
    }
  }
})
