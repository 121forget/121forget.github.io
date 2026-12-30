import DefaultTheme from 'vitepress/theme'
import CustomLayout from './Layout.vue'
import './custom.css'

export default {
  ...DefaultTheme,
  Layout: CustomLayout
}
