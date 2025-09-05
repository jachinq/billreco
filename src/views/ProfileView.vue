<template>
  <div class="space-y-6">
    <!-- 页面标题 -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">个人设置</h1>
      <p class="text-gray-600">管理您的账户信息和应用设置</p>
    </div>

    <!-- 用户信息卡片 -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div class="flex items-center space-x-4">
        <div class="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
          <span class="text-white text-2xl font-bold">
            {{ userInitial }}
          </span>
        </div>
        <div>
          <h2 class="text-xl font-semibold text-gray-900">{{ authStore.user?.username }}</h2>
          <p class="text-gray-600">{{ authStore.user?.email }}</p>
          <p class="text-sm text-gray-500">
            注册时间: {{ formatDate(authStore.user?.createdAt || '', 'YYYY年MM月DD日') }}
          </p>
        </div>
      </div>
    </div>

    <!-- 设置选项 -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- 账户设置 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="p-6 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900">账户设置</h3>
        </div>
        <div class="p-6 space-y-4">
          <button class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            @click="showPasswordModal = true">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-gray-900">修改密码</div>
                <div class="text-sm text-gray-500">更改您的登录密码</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            @click="showProfileModal = true">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-gray-900">个人信息</div>
                <div class="text-sm text-gray-500">编辑用户名和邮箱</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <!-- 应用设置 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="p-6 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900">应用设置</h3>
        </div>
        <div class="p-6 space-y-4">
          <button class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            @click="$router.push('/category-manage')">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-gray-900">分类管理</div>
                <div class="text-sm text-gray-500">管理收支分类</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            @click="exportData">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-gray-900">数据导出</div>
                <div class="text-sm text-gray-500">导出所有账单数据</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            @click="clearAllData">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-medium text-gray-900">清空数据</div>
                <div class="text-sm text-gray-500">删除所有账单记录</div>
              </div>
            </div>
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">使用统计</h3>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-600">{{ totalBills }}</div>
          <div class="text-sm text-gray-500">总账单数</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-green-600">{{ totalAccounts }}</div>
          <div class="text-sm text-gray-500">账户数量</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-purple-600">{{ totalCategories }}</div>
          <div class="text-sm text-gray-500">分类数量</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-600">{{ usageDays }}</div>
          <div class="text-sm text-gray-500">使用天数</div>
        </div>
      </div>
    </div>

    <!-- 退出登录 -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-900">账户管理</h3>
          <p class="text-sm text-gray-500">退出当前账户</p>
        </div>
        <BaseButton type="danger" @click="showLogoutModal = true">
          退出登录
        </BaseButton>
      </div>
    </div>

    <!-- 修改密码模态框 -->
    <BaseModal v-model="showPasswordModal" title="修改密码" size="md">
      <form @submit.prevent="handleChangePassword" class="space-y-4">
        <BaseInput v-model="passwordForm.oldPassword" type="password" label="当前密码" placeholder="请输入当前密码" required
          :error="passwordErrors.oldPassword" />
        <BaseInput v-model="passwordForm.newPassword" type="password" label="新密码" placeholder="请输入新密码（至少6位）" required
          :error="passwordErrors.newPassword" />
        <BaseInput v-model="passwordForm.confirmPassword" type="password" label="确认新密码" placeholder="请再次输入新密码" required
          :error="passwordErrors.confirmPassword" />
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

    <!-- 分类管理模态框 -->
    <BaseModal v-model="showCategoryModal" title="分类管理" size="md" :closeOnBackdrop=false>
            <div class="space-y-4">
        <div class="flex justify-between items-center">
          <div class="flex space-x-2">
            <button
              v-for="type in ['expense', 'income']"
              :key="type"
              :class="[
                'px-3 py-1 text-sm rounded-md transition-colors',
                activeCategoryTab === type
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              ]"
              @click="activeCategoryTab = (type as 'expense' | 'income')"
            >
              {{ type === 'expense' ? '支出分类' : '收入分类' }}
            </button>
          </div>
          <BaseButton
            type="primary"
            size="sm"
            @click="showAddCategoryModal = true"
          >
            添加分类
          </BaseButton>
        </div>

        <div class="max-h-96 overflow-y-auto">
          <div v-if="currentCategories.length === 0" class="text-center py-8">
            <p class="text-gray-500">暂无{{ activeCategoryTab === 'expense' ? '支出' : '收入' }}分类</p>
          </div>
          <div v-else class="space-y-2">
            <CategoryCard
              v-for="category in currentCategories"
              :key="category.id"
              :category="category"
              :show-actions="true"
              @edit="handleEditCategory"
              @delete="handleDeleteCategory"
            />
          </div>
        </div>
      </div>

    </BaseModal>

    <!-- 退出登录确认模态框 -->
    <BaseModal v-model="showLogoutModal" title="确认退出" size="sm">
      <div class="text-center">
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
          <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
import type { Category } from '@/types'
import { formatDate, isValidEmail } from '@/utils'
import dayjs from 'dayjs'

import BaseButton from '@/components/BaseButton.vue'
import BaseModal from '@/components/BaseModal.vue'
import BaseInput from '@/components/BaseInput.vue'
import CategoryCard from '@/components/CategoryCard.vue'

const router = useRouter()
const authStore = useAuthStore()
const billStore = useBillStore()
const accountStore = useAccountStore()
const categoryStore = useCategoryStore()

// 模态框状态
const showPasswordModal = ref(false)
const showProfileModal = ref(false)
const showCategoryModal = ref(false)
const showAddCategoryModal = ref(false)
const showLogoutModal = ref(false)

// 加载状态
const passwordLoading = ref(false)
const profileLoading = ref(false)

// 分类管理标签
const activeCategoryTab = ref<'expense' | 'income'>('expense')

// 用户名首字母
const userInitial = computed(() => {
  return authStore.user?.username?.charAt(0).toUpperCase() || 'U'
})

// 统计数据
const totalBills = computed(() => billStore.bills.length)
const totalAccounts = computed(() => accountStore.accounts.length)
const totalCategories = computed(() => categoryStore.categories.length)
const usageDays = computed(() => {
  if (!authStore.user?.createdAt) return 0
  return dayjs().diff(dayjs(authStore.user.createdAt), 'day')
})

// 当前分类列表
const currentCategories = computed(() => {
  return activeCategoryTab.value === 'expense'
    ? categoryStore.expenseCategories
    : categoryStore.incomeCategories
})

// 修改密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordErrors = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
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
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })

    showPasswordModal.value = false
    resetPasswordForm()
    // 显示成功提示
  } catch (error: any) {
    passwordErrors.oldPassword = error.message || '修改密码失败'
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

// 编辑分类
function handleEditCategory(category: Category) {
  // TODO: 实现编辑分类功能
  console.log('编辑分类:', category)
}

// 删除分类
async function handleDeleteCategory(category: Category) {
  if (confirm(`确定要删除分类"${category.name}"吗？`)) {
    try {
      await categoryStore.deleteCategory(category.id)
    } catch (error) {
      console.error('删除分类失败:', error)
    }
  }
}

// 导出数据
function exportData() {
  // TODO: 实现数据导出功能
  console.log('导出数据')
}

// 清空所有数据
function clearAllData() {
  if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
    // TODO: 实现清空数据功能
    console.log('清空数据')
  }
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

  if (!passwordForm.oldPassword) {
    passwordErrors.oldPassword = '请输入当前密码'
    isValid = false
  }

  if (!passwordForm.newPassword) {
    passwordErrors.newPassword = '请输入新密码'
    isValid = false
  } else if (passwordForm.newPassword.length < 6) {
    passwordErrors.newPassword = '密码长度不能少于6位'
    isValid = false
  }

  if (!passwordForm.confirmPassword) {
    passwordErrors.confirmPassword = '请确认新密码'
    isValid = false
  } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordErrors.confirmPassword = '两次输入的密码不一致'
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
    confirmPassword: ''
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
})
</script>
