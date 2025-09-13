<template>
  <div class="space-y-6">
    <!-- 页面标题 -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-text-primary transition-colors duration-300">首页</h1>
        <p class="text-text-secondary transition-colors duration-300">欢迎回来，{{ authStore.user?.username }}</p>
      </div>
      <div class="text-right">
        <div class="text-sm text-text-muted transition-colors duration-300">{{ currentDate }}</div>
        <div class="text-xs text-text-muted transition-colors duration-300">{{ currentTime }}</div>
      </div>
    </div>

    <!-- 本月统计卡片 -->
     <div class="flex flex-col gap-4 sm:flex-row sm:justify-between bg-primary rounded-lg shadow-sm border border-secondary p-6 transition-colors duration-300">
      <div class="flex flex-col">
        <p>
          本月结余
          <span v-if="isNegativeBalance">🤣</span>
          <span v-else>🎉 </span>
        </p>
        <span class='font-bold text-3xl' :class="isNegativeBalance ? 'text-error-text' : 'text-success-text'">{{ formatAmount(statisticsStore.currentMonthStats.balance) }}</span>
      </div>
      <div class="grid grid-cols-2 gap-6">
        <div class="flex flex-col items-center">
          <span>本月支出</span>
          <span class="font-bold text-2xl text-error-text">{{ formatAmount(statisticsStore.currentMonthStats.expense) }}</span>
        </div>
        <div class="flex flex-col items-center">
          <span>本月收入</span>
          <span class="font-bold text-2xl text-success-text">{{ formatAmount(statisticsStore.currentMonthStats.income) }}</span>
        </div>
      </div>
     </div>

    <!-- 最近账单 -->
    <div class="bg-primary rounded-lg shadow-sm border border-secondary transition-colors duration-300">
      <div class="p-6 border-b border-muted">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-text-primary transition-colors duration-300">最近账单</h2>
          <router-link to="/bills" class="text-sm text-info-text hover:text-info-hover transition-colors duration-200">
            查询账单
          </router-link>
        </div>
      </div>

      <div class="p-6">
        <LoadingSpinner v-if="billStore.loading" size="sm" text="加载中..." />

        <div v-else-if="billStore.recentBills.length === 0" class="text-center py-8">
          <div class="text-text-primary mb-2 transition-colors duration-300">
            <svg class="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p class="text-text-primary transition-colors duration-300">暂无账单记录</p>
          <BaseButton type="primary" size="sm" class="mt-2" @click="router.push('/bills/create')">
            添加第一笔账单
          </BaseButton>
        </div>

        <div v-else class="space-y-3">
          <BillCard v-for="bill in billStore.recentBills.slice(0, 10)" :key="bill.id" :bill="bill"
            @click="handleBillClick" />
        </div>
      </div>
    </div>

    <!-- 账单详情模态框 -->
    <BaseModal v-model="showBillDetailModal" title="账单详情" size="md">
      <div v-if="selectedBill" class="space-y-4">
        <div class="text-center">
          <div :class="[
            'text-3xl font-bold',
            selectedBill.bill_type === 'expense'
              ? 'text-error-text'
              : selectedBill.bill_type === 'income'
                ? 'text-success-text'
                : 'text-info-text'
          ]">
            {{ formatAmount(selectedBill.amount) }}
          </div>
          <div class="text-sm text-text-secondary mt-1">
            {{ formatDate(selectedBill.date, 'YYYY年MM月DD日') }}
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-text-muted">类型</span>
            <span class="font-medium">{{ getBillTypeName(selectedBill.bill_type) }}</span>
          </div>
          <div v-if="selectedBill.category" class="flex justify-between">
            <span class="text-text-muted">分类</span>
            <span class="font-medium">{{ selectedBill.category.name }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-text-muted">账户</span>
            <span class="font-medium">{{ selectedBill.account?.name }}</span>
          </div>
          <div v-if="selectedBill.target_account" class="flex justify-between">
            <span class="text-text-muted">转入账户</span>
            <span class="font-medium">{{ selectedBill.target_account.name }}</span>
          </div>
          <div v-if="selectedBill.description" class="flex justify-between">
            <span class="text-text-muted">备注</span>
            <span class="font-medium">{{ selectedBill.description }}</span>
          </div>
        </div>

        <div class="flex justify-end space-x-3 pt-4 border-t">
          <BaseButton type="secondary" @click="showBillDetailModal = false">
            关闭
          </BaseButton>
          <BaseButton type="primary" @click="handleEditBill(selectedBill)">
            编辑
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useBillStore } from '@/stores/bill'
import { useStatisticsStore } from '@/stores/statistics'
import type { Bill } from '@/types'
import { formatAmount, formatDate, getBillTypeName } from '@/utils'
import dayjs from 'dayjs'

import BillCard from '@/components/BillCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseModal from '@/components/BaseModal.vue'
import BaseButton from '@/components/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()
const billStore = useBillStore()
const statisticsStore = useStatisticsStore()

const showBillDetailModal = ref(false)
const selectedBill = ref<Bill | null>(null)

// 当前日期时间
const currentDate = computed(() => dayjs().format('YYYY年MM月DD日'))
const currentTime = computed(() => dayjs().format('HH:mm'))

// 本月结余是否为负数
const isNegativeBalance = computed(() => statisticsStore.currentMonthStats.balance < 0)

/* // 快速操作
const quickActions = [
  {
    name: '记支出',
    action: 'expense',
    icon: 'svg',
    bgColor: 'bg-red-100',
    iconColor: 'text-error-text'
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
} */

// 处理账单点击
function handleBillClick(bill: Bill) {
  selectedBill.value = bill
  showBillDetailModal.value = true
}

// 编辑账单
function handleEditBill(bill: Bill) {
  router.push(`/bills/edit/${bill.id}`)
}

// 创建账单
// async function handleCreateBill(form: BillFormType) {
//   billLoading.value = true
//   try {
//     await billStore.createBill(form)
//     showBillModal.value = false

//     // 刷新数据
//     await Promise.all([
//       billStore.fetchRecentBills(),
//       statisticsStore.fetchCurrentMonthStats(),
//     ])
//   } catch (error) {
//     console.error('创建账单失败:', error)
//   } finally {
//     billLoading.value = false
//   }
// }

// 更新账单
// async function handleUpdateBill(form: BillFormType) {
//   if (!selectedBill.value) return

//   billLoading.value = true
//   try {
//     await billStore.updateBill(selectedBill.value.id, form)
//     showEditModal.value = false
//     selectedBill.value = null

//     // 刷新数据
//     await Promise.all([
//       billStore.fetchRecentBills(),
//       statisticsStore.fetchCurrentMonthStats(),
//     ])
//   } catch (error) {
//     console.error('更新账单失败:', error)
//   } finally {
//     billLoading.value = false
//   }
// }

// 页面初始化
onMounted(async () => {
  try {
    await Promise.all([
      billStore.fetchRecentBills(),
      statisticsStore.fetchCurrentMonthStats(),
    ])
  } catch (error) {
    console.error('初始化数据失败:', error)
  }
})
</script>
