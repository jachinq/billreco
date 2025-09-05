<template>
  <div class="space-y-6">
    <!-- 页面标题 -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">首页</h1>
        <p class="text-gray-600">欢迎回来，{{ authStore.user?.username }}</p>
      </div>
      <div class="text-right">
        <div class="text-sm text-gray-500">{{ currentDate }}</div>
        <div class="text-xs text-gray-400">{{ currentTime }}</div>
      </div>
    </div>

    <!-- 本月统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatisticsCard
        title="本月支出"
        :value="statisticsStore.currentMonthStats.expense"
        type="expense"
        :trend="statisticsStore.currentMonthStats.expenseChange"
        description="比上月"
      />
      <StatisticsCard
        title="本月收入"
        :value="statisticsStore.currentMonthStats.income"
        type="income"
        :trend="statisticsStore.currentMonthStats.incomeChange"
        description="比上月"
      />
      <StatisticsCard
        title="本月结余"
        :value="statisticsStore.currentMonthStats.balance"
        type="balance"
        description="收入 - 支出"
      />
    </div>

    <!-- 快速操作 -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          v-for="action in quickActions"
          :key="action.name"
          class="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          @click="handleQuickAction(action.action)"
        >
          <div :class="['w-12 h-12 rounded-full flex items-center justify-center mb-2', action.bgColor]">
            <component :is="action.icon" :class="['w-6 h-6', action.iconColor]" />
          </div>
          <span class="text-sm font-medium text-gray-900">{{ action.name }}</span>
        </button>
      </div>
    </div>

    <!-- 最近账单和趋势图表 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 最近账单 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">最近账单</h2>
            <router-link
              to="/bills"
              class="text-sm text-blue-600 hover:text-blue-500"
            >
              查看全部
            </router-link>
          </div>
        </div>
        
        <div class="p-6">
          <LoadingSpinner v-if="billStore.loading" size="sm" text="加载中..." />
          
          <div v-else-if="billStore.recentBills.length === 0" class="text-center py-8">
            <div class="text-gray-400 mb-2">
              <svg class="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p class="text-gray-500">暂无账单记录</p>
            <BaseButton
              type="primary"
              size="sm"
              class="mt-2"
              @click="showBillModal = true"
            >
              添加第一笔账单
            </BaseButton>
          </div>

          <div v-else class="space-y-3">
            <BillCard
              v-for="bill in billStore.recentBills.slice(0, 5)"
              :key="bill.id"
              :bill="bill"
              @click="handleBillClick"
            />
          </div>
        </div>
      </div>

      <!-- 近7天趋势图 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="p-6 border-b border-gray-200">
          <h2 class="text-lg font-semibold text-gray-900">近7天趋势</h2>
        </div>
        
        <div class="p-6">
          <ChartCard
            v-if="trendChartData"
            title=""
            type="line"
            :data="trendChartData"
            :options="trendChartOptions"
            :height="200"
          />
          <LoadingSpinner v-else size="sm" text="加载图表..." />
        </div>
      </div>
    </div>

    <!-- 添加账单模态框 -->
    <BaseModal
      v-model="showBillModal"
      title="添加账单"
      size="lg"
    >
      <BillForm
        :loading="billLoading"
        @submit="handleCreateBill"
        @cancel="showBillModal = false"
      />
    </BaseModal>

    <!-- 账单详情模态框 -->
    <BaseModal
      v-model="showBillDetailModal"
      title="账单详情"
      size="md"
    >
      <div v-if="selectedBill" class="space-y-4">
        <div class="text-center">
          <div 
            :class="[
              'text-3xl font-bold',
              selectedBill.type === 'expense' 
                ? 'text-red-600' 
                : selectedBill.type === 'income' 
                ? 'text-green-600' 
                : 'text-blue-600'
            ]"
          >
            {{ formatAmount(selectedBill.amount) }}
          </div>
          <div class="text-sm text-gray-500 mt-1">
            {{ formatDate(selectedBill.date, 'YYYY年MM月DD日') }}
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-600">类型</span>
            <span class="font-medium">{{ getBillTypeName(selectedBill.type) }}</span>
          </div>
          <div v-if="selectedBill.category" class="flex justify-between">
            <span class="text-gray-600">分类</span>
            <span class="font-medium">{{ selectedBill.category.name }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">账户</span>
            <span class="font-medium">{{ selectedBill.account?.name }}</span>
          </div>
          <div v-if="selectedBill.targetAccount" class="flex justify-between">
            <span class="text-gray-600">转入账户</span>
            <span class="font-medium">{{ selectedBill.targetAccount.name }}</span>
          </div>
          <div v-if="selectedBill.description" class="flex justify-between">
            <span class="text-gray-600">备注</span>
            <span class="font-medium">{{ selectedBill.description }}</span>
          </div>
        </div>

        <div class="flex justify-end space-x-3 pt-4 border-t">
          <BaseButton
            type="secondary"
            @click="showBillDetailModal = false"
          >
            关闭
          </BaseButton>
          <BaseButton
            type="primary"
            @click="handleEditBill"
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
import { useAuthStore } from '@/stores/auth'
import { useBillStore } from '@/stores/bill'
import { useStatisticsStore } from '@/stores/statistics'
import { useAccountStore } from '@/stores/account'
import { useCategoryStore } from '@/stores/category'
import type { Bill, BillFormType } from '@/types'
import { formatAmount, formatDate, getBillTypeName } from '@/utils'
import dayjs from 'dayjs'

import StatisticsCard from '@/components/StatisticsCard.vue'
import BillCard from '@/components/BillCard.vue'
import ChartCard from '@/components/ChartCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseModal from '@/components/BaseModal.vue'
import BillForm from '@/components/BillForm.vue'
import BaseButton from '@/components/BaseButton.vue'

const authStore = useAuthStore()
const billStore = useBillStore()
const statisticsStore = useStatisticsStore()
const accountStore = useAccountStore()
const categoryStore = useCategoryStore()

const showBillModal = ref(false)
const showBillDetailModal = ref(false)
const billLoading = ref(false)
const selectedBill = ref<Bill | null>(null)

// 当前日期时间
const currentDate = computed(() => dayjs().format('YYYY年MM月DD日'))
const currentTime = computed(() => dayjs().format('HH:mm'))

// 快速操作
const quickActions = [
  {
    name: '记支出',
    action: 'expense',
    icon: 'svg',
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600'
  },
  {
    name: '记收入',
    action: 'income',
    icon: 'svg',
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600'
  },
  {
    name: '转账',
    action: 'transfer',
    icon: 'svg',
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600'
  },
  {
    name: '查看统计',
    action: 'statistics',
    icon: 'svg',
    bgColor: 'bg-purple-100',
    iconColor: 'text-purple-600'
  }
]

// 趋势图表数据
const trendChartData = computed(() => {
  if (!statisticsStore.trendData.length) return null

  const labels = statisticsStore.trendData.map(item => 
    dayjs(item.date).format('MM/DD')
  )
  const expenseData = statisticsStore.trendData.map(item => item.expense)
  const incomeData = statisticsStore.trendData.map(item => item.income)

  return {
    labels,
    datasets: [
      {
        label: '支出',
        data: expenseData,
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.1
      },
      {
        label: '收入',
        data: incomeData,
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.1
      }
    ]
  }
})

const trendChartOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: 'bottom' as const,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(0, 0, 0, 0.1)',
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
}

// 处理快速操作
function handleQuickAction(action: string) {
  switch (action) {
    case 'expense':
    case 'income':
    case 'transfer':
      showBillModal.value = true
      break
    case 'statistics':
      // 跳转到统计页面
      break
  }
}

// 处理账单点击
function handleBillClick(bill: Bill) {
  selectedBill.value = bill
  showBillDetailModal.value = true
}

// 编辑账单
function handleEditBill() {
  // TODO: 实现编辑功能
  showBillDetailModal.value = false
}

// 创建账单
async function handleCreateBill(form: BillFormType) {
  billLoading.value = true
  try {
    await billStore.createBill(form)
    showBillModal.value = false
    
    // 刷新数据
    await Promise.all([
      billStore.fetchRecentBills(),
      statisticsStore.fetchCurrentMonthStats(),
      statisticsStore.fetchTrendData(),
      accountStore.fetchTotalAssets()
    ])
  } catch (error) {
    console.error('创建账单失败:', error)
  } finally {
    billLoading.value = false
  }
}

// 页面初始化
onMounted(async () => {
  try {
    await Promise.all([
      billStore.fetchRecentBills(),
      statisticsStore.fetchCurrentMonthStats(),
      statisticsStore.fetchTrendData()
    ])
  } catch (error) {
    console.error('初始化数据失败:', error)
  }
})
</script>
