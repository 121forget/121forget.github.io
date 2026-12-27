---
layout: page
title: 动作库
description: 按「脚本 / 网站」分类浏览、搜索并免费下载 RustyText 动作脚本与网页搜索配置。
---

<script setup>
import ActionLibrary from './components/ActionLibrary.vue'
</script>

<div class="rt-page">
  <div style="margin-bottom: 20px;">
    <h1 style="margin: 0 0 10px; font-size: 30px; border: none; padding: 0;">动作库</h1>
    <p style="margin: 0; color: var(--vp-c-text-2); font-size: 15px; line-height: 1.75;">
      提供「脚本」与「网站」两类社区配置。每个动作都可以选择<strong>打开应用安装</strong>（通过 <code>rustytext://</code> 唤起本机 RustyText v0.5.3+ 并生成导入预览，确认后生效）或<strong>预览下载</strong>（查看源码后下载 JSON 手动导入）。
    </p>
  </div>

  <ActionLibrary />
</div>
