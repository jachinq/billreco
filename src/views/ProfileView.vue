<template>
  <div class="space-y-6 mb-10">
    <!-- 页面标题 -->
    <div>
      <h1 class="text-2xl font-bold text-text-primary">个人设置</h1>
      <p class="text-text-secondary">管理您的账户信息和应用设置</p>
    </div>

    <!-- 用户信息卡片 -->
    <div class="bg-primary rounded-lg shadow-sm border border-secondary p-6">
      <div class="flex items-center space-x-4">
        <div class="w-16 h-16 bg-info-bg rounded-full flex items-center justify-center">
          <component :is="iconMap.user" class="fill-text-secondary w-8 h-8"/>
        </div>
        <div>
          <h2 class="text-xl font-semibold text-text-primary">{{ authStore.user?.username }}</h2>
          <p class="text-text-secondary">{{ authStore.user?.email }}</p>
          <p class="text-sm text-text-secondary">
            注册时间: {{ formatDate(authStore.user?.created_at || '', 'YYYY年MM月DD日') }}
          </p>
        </div>
      </div>
    </div>

    <!-- 设置选项 -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- 账户设置 -->
      <div class="bg-primary rounded-lg shadow-sm border border-secondary">
        <div class="p-6 border-b border-card-secondary">
          <h3 class="text-lg font-semibold text-text-primary">系统设置</h3>
        </div>
        <div class="p-6 space-y-4">
          <button class="w-full flex items-center justify-between p-3 rounded-lg bg-card-primary hover:bg-card-hover-bg transition-colors"
            @click="showPasswordModal = true">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-text-secondary">修改密码</div>
                <div class="text-sm text-text-muted">更改您的登录密码</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button class="w-full flex items-center justify-between p-3 rounded-lg bg-card-primary hover:bg-card-hover-bg transition-colors"
            @click="showProfileModal = true">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-text-secondary">个人信息</div>
                <div class="text-sm text-text-muted">编辑用户名和邮箱</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

                    <button class="w-full flex items-center justify-between p-3 rounded-lg bg-card-primary hover:bg-card-hover-bg transition-colors"
            @click="exportData">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-text-secondary">数据导出</div>
                <div class="text-sm text-text-muted">导出所有账单数据</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <!-- 应用设置 -->
      <div class=" bg-primary rounded-lg shadow-sm border border-card-secondary">
        <div class="p-6 border-b border-card-secondary">
          <h3 class="text-lg font-semibold text-text-primary">应用设置</h3>
        </div>
        <div class="p-6 space-y-4">
          <button class="w-full flex items-center justify-between p-3 rounded-lg bg-card-primary hover:bg-card-hover-bg transition-colors"
            @click="$router.push('/category-manage')">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-text-secondary">分类管理</div>
                <div class="text-sm text-text-muted">管理收支分类</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          
          <button class="w-full flex items-center justify-between p-3 rounded-lg bg-card-primary hover:bg-card-hover-bg transition-colors"
            @click="$router.push('/template-manage')">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-text-secondary">模板管理</div>
                <div class="text-sm text-text-muted">管理快速新增账单的模板</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button class="w-full flex items-center justify-between p-3 rounded-lg bg-card-primary hover:bg-card-hover-bg transition-colors"
            @click="router.push('/account-manage')">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-text-secondary">账户管理</div>
                <div class="text-sm text-text-muted">管理所有的账户</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class=" bg-primary rounded-lg shadow-sm border border-card-secondary p-6">
      <h3 class="text-lg font-semibold text-text-primary mb-4">使用统计</h3>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-600">{{ totalBills }}</div>
          <div class="text-sm text-text-secondary">总账单数</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-green-600">{{ totalAccounts }}</div>
          <div class="text-sm text-text-secondary">账户数量</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-purple-600">{{ totalCategories }}</div>
          <div class="text-sm text-text-secondary">分类数量</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-600">{{ usageDays }}</div>
          <div class="text-sm text-text-secondary">使用天数</div>
        </div>
      </div>
    </div>

    <!-- 退出登录 -->
    <div class="bg-primary rounded-lg shadow-sm border border-card-secondary p-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-text-primary">账户管理</h3>
          <p class="text-sm text-text-secondary">退出当前账户</p>
        </div>
        <BaseButton type="danger" @click="showLogoutModal = true">
          退出登录
        </BaseButton>
      </div>
    </div>

    <!-- 修改密码模态框 -->
    <BaseModal v-model="showPasswordModal" title="修改密码" size="md">
      <form @submit.prevent="handleChangePassword" class="space-y-4">
        <BaseInput v-model="passwordForm.old_password" type="password" label="当前密码" placeholder="请输入当前密码" required
          :error="passwordErrors.old_password" />
        <BaseInput v-model="passwordForm.new_password" type="password" label="新密码" placeholder="请输入新密码（至少6位）" required
          :error="passwordErrors.new_password" />
        <BaseInput v-model="passwordForm.confirm_password" type="password" label="确认新密码" placeholder="请再次输入新密码" required
          :error="passwordErrors.confirm_password" />
        <div class="flex justify-end space-x-3 pt-4">
          <BaseButton type="secondary" @click="showPasswordModal = false">
            取消
          </BaseButton>
          <BaseButton type="primary" html-type="submit" :loading="passwordLoading">
            更新密码
          </BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- 个人信息模态框 -->
    <BaseModal v-model="showProfileModal" title="编辑个人信息" size="md">
      <form @submit.prevent="handleUpdateProfile" class="space-y-4">
        <BaseInput v-model="profileForm.username" type="text" label="用户名" placeholder="请输入用户名" required
          :error="profileErrors.username" />
        <BaseInput v-model="profileForm.email" type="email" label="邮箱" placeholder="请输入邮箱地址" required
          :error="profileErrors.email" />
        <div class="flex justify-end space-x-3 pt-4">
          <BaseButton type="secondary" @click="showProfileModal = false">
            取消
          </BaseButton>
          <BaseButton type="primary" html-type="submit" :loading="profileLoading">
            保存
          </BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- 退出登录确认模态框 -->
    <BaseModal v-model="showLogoutModal" title="确认退出" size="sm">
      <div class="text-center">
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
          <svg class="h-6 w-6 text-error-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.728-.833-2.498 0L3.732 16.5C2.962 18.333 3.924 20 5.464 20z" />
          </svg>
        </div>
        <p class="text-gray-900 mb-6">确定要退出登录吗？</p>
        <div class="flex justify-center space-x-3">
          <BaseButton type="secondary" @click="showLogoutModal = false">
            取消
          </BaseButton>
          <BaseButton type="danger" @click="handleLogout">
            退出登录
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useBillStore } from '@/stores/bill'
import { useAccountStore } from '@/stores/account'
import { useCategoryStore } from '@/stores/category'
import { formatDate, isValidEmail } from '@/utils'
import dayjs from 'dayjs'

import BaseButton from '@/components/BaseButton.vue'
import BaseModal from '@/components/BaseModal.vue'
import BaseInput from '@/components/BaseInput.vue'
import { iconMap } from '@/components/icon'

const router = useRouter()
const authStore = useAuthStore()
const billStore = useBillStore()
const accountStore = useAccountStore()
const categoryStore = useCategoryStore()

// 模态框状态
const showPasswordModal = ref(false)
const showProfileModal = ref(false)
const showLogoutModal = ref(false)

// 加载状态
const passwordLoading = ref(false)
const profileLoading = ref(false)

// 统计数据
const totalBills = computed(() => billStore.bills.length)
const totalAccounts = computed(() => accountStore.accounts.length)
const totalCategories = computed(() => categoryStore.categories.length)
const usageDays = computed(() => {
  if (!authStore.user?.created_at) return 0
  return dayjs().diff(dayjs(authStore.user.created_at), 'day')
})

// 修改密码表单
const passwordForm = reactive({
  old_password: '',
  new_password: '',
  confirm_password: ''
})

const passwordErrors = reactive({
  old_password: '',
  new_password: '',
  confirm_password: ''
})

// 个人信息表单
const profileForm = reactive({
  username: '',
  email: ''
})

const profileErrors = reactive({
  username: '',
  email: ''
})

// 修改密码
async function handleChangePassword() {
  if (!validatePasswordForm()) return

  passwordLoading.value = true
  try {
    await authStore.changePassword({
      old_password: passwordForm.old_password,
      new_password: passwordForm.new_password
    })

    showPasswordModal.value = false
    resetPasswordForm()
    // 退出登录
    authStore.logout()
    // 刷新页面
    window.location.reload()
  } catch (error: any) {
    passwordErrors.old_password = error.message || '修改密码失败'
  } finally {
    passwordLoading.value = false
  }
}

// 更新个人信息
async function handleUpdateProfile() {
  if (!validateProfileForm()) return

  profileLoading.value = true
  try {
    // TODO: 实现更新个人信息的API
    showProfileModal.value = false
    resetProfileForm()
    // 刷新用户信息
    await authStore.getCurrentUser()
  } catch (error: any) {
    profileErrors.username = error.message || '更新信息失败'
  } finally {
    profileLoading.value = false
  }
}

// 导出数据
function exportData() {
  // TODO: 实现数据导出功能
  console.log('导出数据')
}

// 退出登录
async function handleLogout() {
  try {
    await authStore.logout()
    router.push('/login')
  } catch (error) {
    console.error('退出登录失败:', error)
  }
}

// 表单验证
function validatePasswordForm(): boolean {
  clearPasswordErrors()
  let isValid = true

  if (!passwordForm.old_password) {
    passwordErrors.old_password = '请输入当前密码'
    isValid = false
  }

  if (!passwordForm.new_password) {
    passwordErrors.new_password = '请输入新密码'
    isValid = false
  } else if (passwordForm.new_password.length < 6) {
    passwordErrors.new_password = '密码长度不能少于6位'
    isValid = false
  }

  if (!passwordForm.confirm_password) {
    passwordErrors.confirm_password = '请确认新密码'
    isValid = false
  } else if (passwordForm.new_password !== passwordForm.confirm_password) {
    passwordErrors.confirm_password = '两次输入的密码不一致'
    isValid = false
  }

  return isValid
}

function validateProfileForm(): boolean {
  clearProfileErrors()
  let isValid = true

  if (!profileForm.username.trim()) {
    profileErrors.username = '请输入用户名'
    isValid = false
  }

  if (!profileForm.email.trim()) {
    profileErrors.email = '请输入邮箱'
    isValid = false
  } else if (!isValidEmail(profileForm.email)) {
    profileErrors.email = '请输入有效的邮箱地址'
    isValid = false
  }

  return isValid
}

// 清空错误信息
function clearPasswordErrors() {
  Object.keys(passwordErrors).forEach(key => {
    passwordErrors[key as keyof typeof passwordErrors] = ''
  })
}

function clearProfileErrors() {
  Object.keys(profileErrors).forEach(key => {
    profileErrors[key as keyof typeof profileErrors] = ''
  })
}

// 重置表单
function resetPasswordForm() {
  Object.assign(passwordForm, {
    oldPassword: '',
    newPassword: '',
    confirm_password: ''
  })
  clearPasswordErrors()
}

function resetProfileForm() {
  Object.assign(profileForm, {
    username: authStore.user?.username || '',
    email: authStore.user?.email || ''
  })
  clearProfileErrors()
}

// 初始化
onMounted(() => {
  resetProfileForm()
  billStore.fetchBills()
})
</script>
