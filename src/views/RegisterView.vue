<template>
  <div class="min-h-screen flex items-center justify-center bg-primary py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <!-- 头部 -->
      <div class="text-center">
        <div class="mx-auto h-16 w-16 bg-info-bg rounded-xl flex items-center justify-center">
          <span class="text-text-primary font-bold text-2xl">B</span>
        </div>
        <h2 class="mt-6 text-3xl font-extrabold text-text-primary">
          创建新账户
        </h2>
        <p class="mt-2 text-sm text-text-muted">
          已有账户？
          <router-link to="/login" class="font-medium  text-info-text hover:text-info-hover">
            立即登录
          </router-link>
        </p>
      </div>

      <!-- 注册表单 -->
      <form class="mt-8 space-y-6" @submit.prevent="handleRegister">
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
            v-model="form.email"
            type="email"
            label="邮箱"
            placeholder="请输入邮箱地址"
            required
            :error="errors.email"
          />

          <BaseInput
            v-model="form.password"
            type="password"
            label="密码"
            placeholder="请输入密码（至少6位）"
            required
            :error="errors.password"
          />

          <BaseInput
            v-model="form.confirm_password"
            type="password"
            label="确认密码"
            placeholder="请再次输入密码"
            required
            :error="errors.confirm_password"
          />
        </div>

        <div class="flex items-center">
          <input
            id="agree-terms"
            v-model="agreeTerms"
            type="checkbox"
            class="h-4 w-4 bg-primary text-info-text focus:ring-info-hover border-muted rounded"
          />
          <label for="agree-terms" class="ml-2 block text-sm text-text-muted">
            我同意
            <a href="#" class=" text-info-text hover:text-info-hover">服务条款</a>
            和
            <a href="#" class=" text-info-text hover:text-info-hover">隐私政策</a>
          </label>
        </div>

        <BaseButton
          type="primary"
          block
          :loading="loading"
          :disabled="!agreeTerms"
          html-type="submit"
        >
          注册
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
import type { RegisterForm } from '@/types'
import { isValidEmail } from '@/utils'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const errorMessage = ref('')
const agreeTerms = ref(false)

// 表单数据
const form = reactive<RegisterForm>({
  username: '',
  email: '',
  password: '',
  confirm_password: ''
})

// 表单验证错误
const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirm_password: ''
})

// 表单验证
function validateForm(): boolean {
  clearErrors()
  let isValid = true

  // 验证用户名
  if (!form.username.trim()) {
    errors.username = '请输入用户名'
    isValid = false
  } else if (form.username.length < 3) {
    errors.username = '用户名长度不能少于3位'
    isValid = false
  } else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
    errors.username = '用户名只能包含字母、数字和下划线'
    isValid = false
  }

  // 验证邮箱
  if (!form.email.trim()) {
    errors.email = '请输入邮箱地址'
    isValid = false
  } else if (!isValidEmail(form.email)) {
    errors.email = '请输入有效的邮箱地址'
    isValid = false
  }

  // 验证密码
  if (!form.password.trim()) {
    errors.password = '请输入密码'
    isValid = false
  } else if (form.password.length < 6) {
    errors.password = '密码长度不能少于6位'
    isValid = false
  }

  // 验证确认密码
  if (!form.confirm_password.trim()) {
    errors.confirm_password = '请确认密码'
    isValid = false
  } else if (form.password !== form.confirm_password) {
    errors.confirm_password = '两次输入的密码不一致'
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

// 处理注册
async function handleRegister() {
  if (!validateForm()) return

  loading.value = true
  try {
    await authStore.register(form)
    
    // 注册成功，跳转到首页
    router.push('/')
  } catch (error: any) {
    errorMessage.value = error.message || '注册失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 引入主题
import { useThemeStore } from '@/stores'
const themeStore = useThemeStore()
onMounted(() => {
  themeStore.initialize()
})
</script>
