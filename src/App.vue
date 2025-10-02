<script setup lang="ts">
import { onMounted } from 'vue'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()

// 应用初始化
onMounted(async () => {
  // 初始化主题
  themeStore.initialize()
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
