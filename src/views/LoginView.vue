<template>
<div v-if="networkChecking" class="min-h-screen flex items-center justify-center bg-primary py-12 px-4 sm:px-6 lg:px-8 flex-col">
  <span>检查网络环境中，请稍候...</span>
  <LoadingSpinner/>
</div>

  <div v-else class="min-h-screen flex items-center justify-center bg-primary py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <!-- 头部 -->
      <div class="text-center">
        <div class="mx-auto h-16 w-16 bg-info-bg rounded-xl flex items-center justify-center">
          <span class="text-text-primary font-bold text-2xl">B</span>
        </div>
        <h2 class="mt-6 text-3xl font-extrabold text-text-primary">
          登录你的账户
        </h2>
        <p class="mt-2 text-sm text-text-muted">
          <router-link to="/server" class="font-medium text-info-text hover:text-info-hover">
            查看服务器设置
          </router-link>
        </p>
        <p class="mt-2 text-sm text-text-muted">
          还没有账户？
          <router-link to="/register" class="font-medium text-info-text hover:text-info-hover">
            立即注册
          </router-link>
        </p>
      </div>

      <!-- 登录表单 -->
      <form class="mt-8 space-y-6" @submit.prevent="handleLogin">
        <div class="space-y-4">
          <BaseInput
            v-model="form.username"
            type="text"
            label="用户名"
            placeholder="请输入用户名"
            required
            :error="errors.username"
          />

          <BaseInput
            v-model="form.password"
            type="password"
            label="密码"
            placeholder="请输入密码"
            required
            :error="errors.password"
          />
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <input
              id="remember-me"
              v-model="rememberMe"
              type="checkbox"
              class="h-4 w-4  text-info-text hover:text-info-hover border-muted rounded"
            />
            <label for="remember-me" class="ml-2 block text-sm text-text-muted">
              记住我
            </label>
          </div>

          <div class="text-sm">
            <a href="#" class="font-medium  text-info-text hover:text-info-hover">
              忘记密码？
            </a>
          </div>
        </div>

        <BaseButton
          type="primary"
          block
          :loading="authStore.loading"
          html-type="submit"
        >
          登录
        </BaseButton>

        <!-- 错误提示 -->
        <div v-if="errorMessage" class="text-error-text text-sm text-center">
          {{ errorMessage }}
        </div>
      </form>

      <!-- 演示账户 -->
      <div class="mt-6 p-4 bg-card-primary rounded-lg">
        <h3 class="text-sm font-medium  text-info-text mb-2">演示账户</h3>
        <div class="text-xs  text-info-text space-y-1">
          <p>用户名: demo</p>
          <p>密码: demo123</p>
        </div>
        <button
          type="button"
          class="mt-2 text-xs  text-info-text hover:text-info-hover underline"
          @click="fillDemoAccount"
        >
          使用演示账户
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { LoginForm } from '@/types'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'
import { storage } from '@/utils'
import { checkNetwork } from '@/utils/request'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const router = useRouter()
const authStore = useAuthStore()
const networkChecking = ref(false)

const errorMessage = ref('')
const rememberMe = ref(false)

// 表单数据
const form = reactive<LoginForm>({
  username: '',
  password: '',
  remember: false
})

// 表单验证错误
const errors = reactive({
  username: '',
  password: ''
})

// 表单验证
function validateForm(): boolean {
  clearErrors()
  let isValid = true

  if (!form.username.trim()) {
    errors.username = '请输入用户名'
    isValid = false
  }

  if (!form.password.trim()) {
    errors.password = '请输入密码'
    isValid = false
  } else if (form.password.length < 6) {
    errors.password = '密码长度不能少于6位'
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

// 处理登录
async function handleLogin() {
  if (!validateForm()) return

  if (rememberMe.value) {
    storage.set('username', form.username)
    form.remember = true
  } else {
    storage.remove('username')
    form.remember = false
  }

  authStore.loading = true
  try {
    await authStore.login(form)
    // 登录成功，跳转到首页
    router.push('/')
  } catch (error: any) {
    console.error('登录失败:', error)
    errorMessage.value = error.message || '登录失败，请检查用户名和密码'
  } finally {
      authStore.loading = false
  }
}

// 填入演示账户信息
function fillDemoAccount() {
  form.username = 'demo'
  form.password = 'demo123'
}

onMounted(async () => {
  if (storage.get('username')) {
    form.username = storage.get('username') || ''
    rememberMe.value = true
  }

  networkChecking.value = true
  await checkNetwork()
  networkChecking.value = false

  // 有的话则直接发起登录请求
  if (authStore.token) {
    await authStore.initialize()
    router.push('/')
  }
})
</script>
