<template>
  <div class="space-y-6">
    <!-- 页面标题 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <button @click="router.back()" class="p-2 rounded-lg hover:bg-gray-100 transition-colors">
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 class="text-2xl font-bold text-gray-900">账户管理</h1>
          <p class="text-gray-600">新增、编辑和管理您的账户</p>
        </div>
      </div>
      <BaseButton
        type="primary"
        @click="handleCreateAccount"
      >
        + 新增账户
      </BaseButton>
    </div>

        <!-- 账户表单页面 -->
    <div v-if="showAccountForm" class="bg-white rounded-lg shadow-sm border border-gray-200">
      <div class="p-6 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">
            {{ editingAccount ? '编辑账户' : '新增账户' }}
          </h2>
          <BaseButton
            type="secondary"
            size="sm"
            @click="handleCancelAccount"
          >
            取消
          </BaseButton>
        </div>
      </div>

      <div class="p-6">
        <AccountForm
          :account="editingAccount"
          :loading="accountLoading"
          @submit="handleSubmitAccount"
          @cancel="handleCancelAccount"
        />
      </div>
    </div>


    <!-- 账户列表 -->
    <div v-else class="bg-white rounded-lg shadow-sm border border-gray-200">
      <div class="p-6 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">账户列表</h2>
          <div class="flex items-center space-x-2">
            <!-- 搜索 -->
            <BaseInput
              v-model="searchQuery"
              type="text"
              placeholder="搜索账户..."
              size="sm"
              clearable
            />
            <!-- 筛选 -->
            <BaseSelect
              v-model="filterType"
              :options="accountTypeFilterOptions"
              size="sm"
            />
          </div>
        </div>
      </div>

      <div class="p-6">
        <LoadingSpinner v-if="accountStore.loading" size="sm" text="加载中..." />
        
        <div v-else-if="filteredAccounts.length === 0" class="text-center py-8">
          <div class="text-gray-400 mb-2">
            <svg class="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m0 0h2M7 7h10M7 11h8M7 15h6" />
            </svg>
          </div>
          <p class="text-gray-500">暂无账户记录</p>
          <BaseButton
            type="primary"
            size="sm"
            class="mt-2"
            @click="handleCreateAccount"
          >
            添加第一个账户
          </BaseButton>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AccountCard
            v-for="account in filteredAccounts"
            :key="account.id"
            :account="account"
            :show-actions="true"
            @click="handleAccountClick"
            @edit="handleEditAccount"
            @delete="handleDeleteAccount"
          />
        </div>
      </div>
    </div>

    <!-- 账户详情模态框 -->
    <BaseModal
      v-model="showAccountDetailModal"
      title="账户详情"
      size="lg"
    >
      <div v-if="selectedAccount" class="space-y-6">
        <!-- 账户基本信息 -->
        <div class="text-center">
          <div 
            class="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white"
            :style="{ backgroundColor: selectedAccount.color }"
          >
            <component :is="getAccountTypeIcon(selectedAccount.account_type)" class="w-8 h-8" />
          </div>
          <h3 class="text-xl font-semibold text-gray-900">{{ selectedAccount.name }}</h3>
          <p class="text-gray-600">{{ getAccountTypeName(selectedAccount.account_type) }}</p>
          <div class="text-3xl font-bold text-gray-900 mt-2">
            {{ formatAmount(selectedAccount.balance) }}
          </div>
        </div>

        <!-- 账户信息 -->
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-gray-600">创建时间</span>
            <div class="font-medium">{{ formatDate(selectedAccount.created_at) }}</div>
          </div>
          <div>
            <span class="text-gray-600">最后更新</span>
            <div class="font-medium">{{ formatDate(selectedAccount.updated_at) }}</div>
          </div>
        </div>

        <!-- 描述 -->
        <div v-if="selectedAccount.description">
          <span class="text-gray-600 text-sm">描述</span>
          <p class="mt-1">{{ selectedAccount.description }}</p>
        </div>

        <!-- 操作按钮 -->
        <div class="flex justify-end space-x-3 pt-4 border-t">
          <BaseButton
            type="secondary"
            @click="showAccountDetailModal = false"
          >
            关闭
          </BaseButton>
          <BaseButton
            type="primary"
            @click="handleEditFromDetail"
          >
            编辑
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAccountStore } from '@/stores/account'
import type { Account, AccountFormType } from '@/types'
import { formatAmount, formatDate, getAccountTypeName } from '@/utils'
import { $confirm } from '@/utils/confirm'

import AccountCard from '@/components/AccountCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseModal from '@/components/BaseModal.vue'
import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BaseSelect from '@/components/BaseSelect.vue'
import AccountForm from '@/components/AccountForm.vue'

const router = useRouter()
const route = useRoute()
const accountStore = useAccountStore()

const showAccountForm = ref(false)
const showAccountDetailModal = ref(false)
const accountLoading = ref(false)
const editingAccount = ref<Account | undefined>(undefined)
const selectedAccount = ref<Account | undefined>(undefined)
const searchQuery = ref('')
const filterType = ref('all')

// 账户类型筛选选项
const accountTypeFilterOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'bank', label: '银行卡' },
  { value: 'cash', label: '现金' },
  { value: 'credit', label: '信用卡' },
  { value: 'alipay', label: '支付宝' },
  { value: 'wechat', label: '微信' },
  { value: 'other', label: '其他' }
]

// 筛选后的账户列表
const filteredAccounts = computed(() => {
  let accounts = accountStore.accounts

  // 类型筛选
  if (filterType.value !== 'all') {
    accounts = accounts.filter(account => account.account_type === filterType.value)
  }

  // 搜索筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    accounts = accounts.filter(account =>
      account.name.toLowerCase().includes(query) ||
      account.description?.toLowerCase().includes(query)
    )
  }

  return accounts
})

// 获取账户类型图标
function getAccountTypeIcon(_type: string) {
  // 返回对应的图标组件
  return 'svg' // 这里应该根据类型返回不同的图标
}

// 处理新增账户
function handleCreateAccount() {
  editingAccount.value = undefined
  showAccountForm.value = true
}

// 处理账户点击
function handleAccountClick(account: Account) {
  selectedAccount.value = account
  showAccountDetailModal.value = true
}

// 处理编辑账户
function handleEditAccount(account: Account) {
  editingAccount.value = account
  showAccountForm.value = true
}

// 从详情页编辑
function handleEditFromDetail() {
  if (selectedAccount.value) {
    editingAccount.value = selectedAccount.value
    showAccountDetailModal.value = false
    showAccountForm.value = true
  }
}

// 处理删除账户
async function handleDeleteAccount(account: Account) {
  const confirmed = await $confirm({
    title: '删除账户',
    message: `确定要删除账户 "${account.name}" 吗？此操作无法撤销。`,
    type: 'danger',
    confirmText: '删除',
    cancelText: '取消'
  })
  
  if (confirmed) {
    try {
      await accountStore.deleteAccount(account.id)
    } catch (error) {
      console.error('删除账户失败:', error)
    }
  }
}

// 提交账户表单
async function handleSubmitAccount(form: AccountFormType) {
  accountLoading.value = true
  try {
    if (editingAccount.value) {
      await accountStore.updateAccount(editingAccount.value.id, form)
    } else {
      await accountStore.createAccount(form)
    }
    
    handleCancelAccount()
    accountStore.fetchTotalAssets()
  } catch (error) {
    console.error('保存账户失败:', error)
  } finally {
    accountLoading.value = false
  }
}

// 取消账户表单
function handleCancelAccount() {
  showAccountForm.value = false
  editingAccount.value = undefined
}

// 页面初始化
onMounted(async () => {
  await accountStore.fetchAccounts()
  
  // 检查是否有编辑参数
  const editId = route.query.edit
  if (editId) {
    const account = accountStore.accounts.find(a => a.id === editId)
    if (account) {
      handleEditAccount(account)
    }
  }
})
</script>