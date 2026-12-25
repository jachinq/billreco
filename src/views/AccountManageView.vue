<template>
  <div class="min-h-screen bg-background">
    <!-- 页面头部 -->
    <div class="bg-primary shadow-sm border-b border-secondary">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-0">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center space-x-4">
            <button @click="$router.back()" class="p-2 rounded-lg hover:bg-muted transition-colors">
              <component :is="iconMap.arrowLeft" class="w-6 h-6" />
            </button>
            <div>
              <h1 class="text-md sm:text-xl font-semibold text-text-primary">账户管理</h1>
              <p class="text-xs sm:text-sm text-text-secondary">管理您的收支账户</p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <BaseButton type="secondary" @click="router.push('/flows')" size="sm">
              账户流水
            </BaseButton>
            <BaseButton type="primary" @click="handleCreateAccount" size="sm">
              新增账户
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-6xl mx-auto p-4 sm:p-6 bg-background">
      <!-- 账户表单页面 -->
      <div v-if="showAccountForm" class="bg-primary rounded-lg shadow-sm border border-secondary">
        <div class="p-6 border-b border-secondary">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-text-secondary">
              {{ editingAccount ? '编辑账户' : '新增账户' }}
            </h2>
            <BaseButton type="secondary" size="sm" @click="handleCancelAccount">
              取消
            </BaseButton>
          </div>
        </div>

        <div class="p-6">
          <AccountForm :account="editingAccount" :loading="accountLoading" @submit="handleSubmitAccount"
            @cancel="handleCancelAccount" />
        </div>
      </div>


      <!-- 账户列表 -->
      <div v-else class="bg-primary rounded-lg shadow-sm border border-secondary">
        <div class="p-4 sm:p-6 border-b border-text-secondary">
          <div class="flex items-center justify-between">
            <h2 class="text-md sm:text-lg font-semibold text-text-primary">账户</h2>
            <div class="flex items-center space-x-2">
              <!-- 搜索 -->
              <BaseInput v-model="searchQuery" type="text" placeholder="搜索账户..." size="sm" clearable />
              <!-- 筛选 -->
              <BaseSelect v-model="filterType" :options="accountTypeFilterOptions" size="sm" />
            </div>
          </div>
        </div>

        <div class="p-2 sm:p-6">
          <LoadingSpinner v-if="accountStore.loading" size="sm" text="加载中..." />

          <div v-else-if="filteredAccounts.length === 0" class="text-center py-8">
            <div class="text-text-muted mb-2">
              <svg class="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m0 0h2M7 7h10M7 11h8M7 15h6" />
              </svg>
            </div>
            <p class="text-text-muted">暂无账户记录</p>
            <BaseButton type="primary" size="sm" class="mt-2" @click="handleCreateAccount">
              添加第一个账户
            </BaseButton>
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AccountCard v-for="account in filteredAccounts" :key="account.id" :account="account" :show-actions="true"
              @click="handleAccountClick" @edit="handleEditAccount" @delete="handleDeleteAccount" />
          </div>
        </div>
      </div>
    </div>

    <!-- 账户详情模态框 -->
    <AccountDetailModal v-model="showAccountDetailModal" :account="selectedAccount" @edit="handleEditFromDetail"
      :close-on-backdrop="true" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAccountStore } from '@/stores/account'
import type { Account, AccountFormType } from '@/types'
import { $confirm } from '@/utils/confirm'

import AccountCard from '@/components/AccountCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BaseSelect from '@/components/BaseSelect.vue'
import AccountForm from '@/components/AccountForm.vue'
import { iconMap } from '@/components/icon'
import AccountDetailModal from '@/components/AccountDetailModal.vue'
import { ACCOUNT_TYPES } from '@/utils/constants'

const route = useRoute()
const router = useRouter()
const accountStore = useAccountStore()

const showAccountForm = ref(false)
const showAccountDetailModal = ref(false)
const accountLoading = ref(false)
const editingAccount = ref<Account | undefined>(undefined)
const selectedAccount = ref<Account | undefined>(undefined)
const searchQuery = ref('')
const filterType = ref('all')

// 账户类型筛选选项
const accountTypeFilterOptions = [{ value: 'all', label: '全部' }, ...ACCOUNT_TYPES]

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
    } catch (error: any) {
      console.error('删除账户失败:', error)
      // 例如账户仍有关联账单时，服务端会拒绝删除并返回原因
      await $confirm({
        title: '删除失败',
        message: error?.message || '删除账户失败，请稍后重试',
        type: 'warning',
        confirmText: '知道了',
        showCancel: false
      })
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