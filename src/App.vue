<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from './stores/auth'
import { useRouter } from 'vue-router'
import { checkNetwork } from './utils/request'

const authStore = useAuthStore()
const router = useRouter()

// 应用初始化
onMounted(async () => {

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
