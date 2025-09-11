<template>
  <div class="space-y-6">
    <!-- 页面标题 -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">资产管理</h1>
        <p class="text-gray-600">管理您的账户和查看资产概览</p>
      </div>
      <BaseButton
        type="primary"
        @click="showAccountModal = true"
      >
        + 添加账户
      </BaseButton>
    </div>

    <!-- 总资产概览 -->
    <div class="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-lg font-medium opacity-90">总资产</h2>
          <div class="text-3xl font-bold mt-1">
            {{ formatAmount(accountStore.totalAssets) }}
          </div>
          <p class="text-sm opacity-75 mt-1">
            共 {{ accountStore.accounts.length }} 个账户
          </p>
        </div>
        <div class="text-right">
          <div class="text-sm opacity-75">本月变化</div>
          <div class="text-xl font-semibold">
            +{{ formatAmount(monthlyChange) }}
          </div>
        </div>
      </div>
    </div>

    <!-- 账户类型统计 -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div
        v-for="(typeData, type) in accountTypeStats"
        :key="type"
        class="bg-white rounded-lg shadow-sm border border-gray-200 p-4"
      >
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <component :is="getAccountTypeIcon(type)" class="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div class="text-sm text-gray-600">{{ getAccountTypeName(type) }}</div>
            <div class="font-semibold">{{ formatAmount(typeData.balance) }}</div>
            <div class="text-xs text-gray-500">{{ typeData.count }} 个账户</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 账户列表 -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200">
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
            @click="showAccountModal = true"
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

    <!-- 账户资产分布图 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 饼图 -->
      <ChartCard
        title="账户资产分布"
        type="doughnut"
        :data="assetDistributionData"
        :options="pieChartOptions"
      >
        <template #legend>
          <div class="grid grid-cols-1 gap-2 text-sm">
            <div
              v-for="account in accountStore.accounts"
              :key="account.id"
              class="flex items-center justify-between"
            >
              <div class="flex items-center space-x-2">
                <div
                  class="w-3 h-3 rounded-full"
                  :style="{ backgroundColor: account.color }"
                ></div>
                <span>{{ account.name }}</span>
              </div>
              <span class="font-medium">{{ formatAmount(account.balance) }}</span>
            </div>
          </div>
        </template>
      </ChartCard>

      <!-- 账户余额趋势 -->
      <ChartCard
        title="账户余额趋势"
        type="line"
        :data="balanceTrendData"
        :options="lineChartOptions"
      />
    </div>

    <!-- 添加/编辑账户模态框 -->
    <BaseModal
      v-model="showAccountModal"
      :title="editingAccount ? '编辑账户' : '添加账户'"
      size="md"
    >
      <AccountForm
        :account="editingAccount"
        :loading="accountLoading"
        @submit="handleSubmitAccount"
        @cancel="handleCancelAccount"
      />
    </BaseModal>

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
import { useAccountStore } from '@/stores/account'
import { useStatisticsStore } from '@/stores/statistics'
import type { Account, AccountFormType } from '@/types'
import { formatAmount, formatDate, getAccountTypeName } from '@/utils'

import StatisticsCard from '@/components/StatisticsCard.vue'
import AccountCard from '@/components/AccountCard.vue'
import ChartCard from '@/components/ChartCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseModal from '@/components/BaseModal.vue'
import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BaseSelect from '@/components/BaseSelect.vue'
import AccountForm from '@/components/AccountForm.vue'

const accountStore = useAccountStore()
const statisticsStore = useStatisticsStore()

const showAccountModal = ref(false)
const showAccountDetailModal = ref(false)
const accountLoading = ref(false)
const editingAccount = ref<Account | null>(null)
const selectedAccount = ref<Account | null>(null)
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

// 本月变化（示例数据）
const monthlyChange = computed(() => {
  return statisticsStore.currentMonthStats.balance
})

// 按类型统计账户
const accountTypeStats = computed(() => {
  const stats: Record<string, { count: number; balance: number }> = {}
  
  accountStore.accounts.forEach(account => {
    if (!stats[account.account_type]) {
      stats[account.account_type] = { count: 0, balance: 0 }
    }
    stats[account.account_type].count++
    stats[account.account_type].balance += account.balance
  })
  
  return stats
})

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

// 资产分布图数据
const assetDistributionData = computed(() => {
  if (!accountStore.accounts.length) return null

  return {
    labels: accountStore.accounts.map(account => account.name),
    datasets: [{
      data: accountStore.accounts.map(account => account.balance),
      backgroundColor: accountStore.accounts.map(account => account.color),
      borderWidth: 2,
      borderColor: '#fff'
    }]
  }
})

// 余额趋势数据（示例数据）
const balanceTrendData = computed(() => {
  // 这里应该从后端获取历史余额数据
  const labels = ['1月', '2月', '3月', '4月', '5月', '6月']
  const data = [10000, 12000, 11500, 13000, 14500, accountStore.totalAssets]

  return {
    labels,
    datasets: [{
      label: '总资产',
      data,
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.1,
      fill: true
    }]
  }
})

// 图表配置
const pieChartOptions = {
  responsive: true,
  plugins: {
    legend: {
      display: false,
    },
  },
}

const lineChartOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: 'bottom' as const,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
    },
  },
}

// 获取账户类型图标
function getAccountTypeIcon(type: string) {
  // 返回对应的图标组件
  return 'svg' // 这里应该根据类型返回不同的图标
}

// 处理账户点击
function handleAccountClick(account: Account) {
  selectedAccount.value = account
  showAccountDetailModal.value = true
}

// 处理编辑账户
function handleEditAccount(account: Account) {
  editingAccount.value = account
  showAccountModal.value = true
}

// 从详情页编辑
function handleEditFromDetail() {
  if (selectedAccount.value) {
    editingAccount.value = selectedAccount.value
    showAccountDetailModal.value = false
    showAccountModal.value = true
  }
}

// 处理删除账户
async function handleDeleteAccount(account: Account) {
  if (confirm(`确定要删除账户 "${account.name}" 吗？`)) {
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
  showAccountModal.value = false
  editingAccount.value = null
}

// 页面初始化
onMounted(() => {
  accountStore.fetchTotalAssets()
  statisticsStore.fetchCurrentMonthStats()
})
</script>
