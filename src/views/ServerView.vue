<template>
  <div class="min-h-screen flex items-center justify-center bg-primary py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <!-- 头部 -->
      <div class="text-center">
        <div class="mx-auto h-16 w-16 bg-info-bg rounded-xl flex items-center justify-center">
          <span class="text-text-primary font-bold text-2xl">B</span>
        </div>
        <h2 class="mt-6 text-3xl font-extrabold text-text-primary">
          设置服务器地址
        </h2>
        <p class="mt-2 text-sm text-text-secondary">
          一切就绪？
          <button @click="$router.back()" class="font-medium text-info-text hover:text-info-hover">
            返回
          </button>
        </p>
        <div class="text-sm text-text-muted">
          <span v-if="request.serverUrl === form.local_server">当前使用环境：内网</span>
          <span v-else-if="request.serverUrl === form.online_server">当前使用环境：外网</span>
        </div>
      </div>

      <form class="mt-8 space-y-6" @submit.prevent="handleSubmit">
        <div class="space-y-4">
          <BaseInput v-model="form.local_server" type="text" label="本地服务器地址" placeholder="请输入内网使用的服务器地址" required
            :error="errors.local_server" />

          <BaseInput v-model="form.online_server" type="text" label="正式服务器地址" placeholder="请输入外网使用的服务器地址"
            :error="errors.online_server" />
        </div>

        <BaseButton type="primary" block :loading="authStore.loading" html-type="submit">
          保存
        </BaseButton>

        <!-- 错误提示 -->
        <div v-if="errorMessage" class="text-error-text text-sm text-center">
          {{ errorMessage }}
        </div>
      </form>

    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { ServerForm } from '@/types'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'
import { getNetworkConfig, setNetworkConfig } from '@/utils/server'

const router = useRouter()
const authStore = useAuthStore()

const errorMessage = ref('')

const defaultConfig = getNetworkConfig();
// 表单数据
const form = reactive<ServerForm>({
  local_server: defaultConfig.internalUrl,
  online_server: defaultConfig.externalUrl,
})

// 表单验证错误
const errors = reactive({
  local_server: '',
  online_server: '',
})

// 表单验证
function validateForm(): boolean {
  clearErrors()
  let isValid = true

  if (!form.local_server.trim()) {
    errors.local_server = '请输入本地服务器地址'
    isValid = false
  }

  if (!form.online_server.trim()) {
    errors.online_server = '请输入正式服务器地址'
    isValid = false
  }
  return isValid
}

// 清空错误信息
function clearErrors() {
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = ''
  })
  errorMessage.value = ''
}

async function handleSubmit() {
  if (!validateForm()) return

  try {
    setNetworkConfig(form.local_server, form.online_server)
    // 重新刷新页面
    window.location.reload()    
  } catch (error: any) {
    errorMessage.value = error.message || '设置失败'
  }
}

// 引入主题
import { useThemeStore } from '@/stores'
import request from '@/utils/request'
const themeStore = useThemeStore()
onMounted(() => {
  themeStore.initialize()
})
</script>
