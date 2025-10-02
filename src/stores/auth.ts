import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginForm, RegisterForm } from '@/types'
import * as authApi from '@/api/auth'
import { storage } from '@/utils'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const user = ref<User | null>(null)
  const token = ref<string | null>(storage.get('token'))
  const loading = ref(false)

  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!user.value)

  // 登录
  async function login(form: LoginForm) {
      console.log("start login", form);
    
    loading.value = true
    try {
      const result = await authApi.login(form)
      console.log(result);
      user.value = result.user
      token.value = result.token
      storage.set('token', result.token)
      return result
    } finally {
      loading.value = false
      console.log("end login");
    }
  }

  // 注册
  async function register(form: RegisterForm) {
    loading.value = true
    try {
      const result = await authApi.register(form)
      user.value = result.user
      token.value = result.token
      storage.set('token', result.token)
      return result
    } finally {
      loading.value = false
    }
  }

  // 获取当前用户信息
  async function getCurrentUser() {
    if (!token.value) return null
    
    loading.value = true

    try {
      const userData = await authApi.getCurrentUser()
      user.value = userData
      return userData
    } catch (error) {
      // 如果获取用户信息失败，清除token
      // logout()
      throw error
    } finally {
      loading.value = false
    }
  }

  // 登出
  async function logout() {
    try {
      if (token.value) {
        await authApi.logout()
      }
    } catch (error) {
      console.error('登出失败:', error)
    } finally {
      user.value = null
      token.value = null
      storage.remove('token')
    }
  }

  // 修改密码
  async function changePassword(data: { old_password: string; new_password: string }) {
    return await authApi.changePassword(data)
  }

  // 重置密码
  async function resetPassword(email: string) {
    return await authApi.resetPassword(email)
  }

  // 初始化（应用启动时调用）
  async function initialize() {
    if (token.value) {
      try {
        await getCurrentUser()
      } catch (error) {
        console.error('初始化用户信息失败:', error)
      }
    }
  }

  return {
    // 状态
    user,
    token,
    loading,
    
    // 计算属性
    isAuthenticated,
    
    // 方法
    login,
    register,
    getCurrentUser,
    logout,
    changePassword,
    resetPassword,
    initialize,
  }
})
