<script setup>
import DefaultTheme from 'vitepress/theme'
import ContactFooter from '../../components/ContactFooter.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #layout-bottom>
      <ContactFooter />
    </template>
  </Layout>
</template>
