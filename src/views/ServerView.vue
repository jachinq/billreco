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
      </div>

      <form class="mt-8 space-y-6" @submit.prevent="handleSubmit">
        <div class="space-y-4">
          <BaseInput v-model="form.local_server" type="text" label="本地服务器地址" placeholder="请输入内网使用的服务器地址" required
            :error="errors.local_server" />

          <BaseInput v-model="form.online_server" type="text" label="正式服务器地址" placeholder="请输入外网使用的服务器地址"
            :error="errors.online_server" />

          <BaseRadioGroup label="网络环境"
            model-value="system"
            :options="[{ label: '内网', value: 'inner' }, { label: '外网', value: 'outer' }, { label: '系统检测', value: 'system' }]"
            layout="horizontal" @change="handleNetworkChange" />
        </div>

        <BaseButton type="primary" block :loading="authStore.loading" html-type="submit">
          保存
        </BaseButton>

        <!-- 错误提示 -->
        <div v-if="errorMessage" class="text-error-text text-sm text-center">
          {{ errorMessage }}
        </div>
      </form>

      <div class="flex flex-col">
        <span>进度：{{ debugInfo.step }}</span>
        <span v-if="debugInfo.error" class="text-error-text text-sm text-center">出现错误：{{ debugInfo.error }}</span>
        <span>检测耗时：{{ debugInfo.ping }}ms</span>
        <span>当前使用地址：{{ request.defaults.baseURL }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import type { ServerForm } from '@/types'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'
import { formatUrl, getNetworkConfig, setNetworkConfig } from '@/utils/request'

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
import request, { apiClient } from '@/utils/request'
import BaseRadioGroup from '@/components/BaseRadioGroup.vue'

const themeStore = useThemeStore()
const isInner = ref(false)
const debugInfo = ref<{
  ping?: number
  step?: string
  error?: string
}>({})

// 网络环境切换
async function handleNetworkChange(value: string | number) {
  let url = ''
  if (value === 'inner' || value === 'system') {
    url = form.local_server
  } else if (value === 'outer') {
    url = form.online_server
  }

  debugInfo.value.step = '正在检测网络环境...'
  debugInfo.value.ping = undefined
  debugInfo.value.error = undefined
  
  request.defaults.baseURL = formatUrl(url)
  const result = await apiClient.ping(formatUrl(url))
  isInner.value = result.isInner
  debugInfo.value = {
    ping: result.duration,
    step: '检测完毕',
    error: result.error,
  }
}

onMounted(async () => {
  themeStore.initialize()
  handleNetworkChange('system');
})
</script>
