<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from './stores/auth'
import { useRouter } from 'vue-router'
import { useThemeStore } from '@/stores/theme'
import { checkNetwork } from './utils/request'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

// 应用初始化
onMounted(async () => {
  // 初始化主题
  themeStore.initialize()

  await checkNetwork()

  // 初始化用户认证状态
  await authStore.initialize()
  router.push('/')

})
</script>

<template>
  <div id="app" class="bg-background">
    <router-view />
  </div>
</template>

<style>
#app {
  min-height: 100vh;
}
</style>
