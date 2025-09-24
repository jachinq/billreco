<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- 本月统计卡片 -->
    <div
      class="flex flex-col gap-4 sm:flex-row sm:justify-between bg-primary rounded-lg shadow-sm border border-secondary p-6 transition-colors duration-300">
      <div class="flex flex-col">
        <span class="text-text-secondary font-medium text-md sm:text-lg">
          本月结余
          <span v-if="isNegativeBalance">🤣</span>
          <span v-else>🎉 </span>
        </span>
        <span class='font-bold text-xl sm:text-3xl'
          :class="isNegativeBalance ? 'text-error-text' : 'text-success-text'">{{
            formatAmount(statisticsStore.overviewStats.balance) }}</span>
      </div>
      <div class="grid grid-cols-2 gap-6">
        <div class="flex flex-col items-center">
          <span class="text-text-secondary font-medium text-sm sm:text-md">本月支出</span>
          <span class="font-bold text-lg sm:text-2xl text-error-text">{{
            formatAmount(statisticsStore.overviewStats.expense) }}</span>
        </div>
        <div class="flex flex-col items-center">
          <span class="text-text-secondary font-medium text-sm sm:text-md">本月收入</span>
          <span class="font-bold text-lg sm:text-2xl text-success-text">{{
            formatAmount(statisticsStore.overviewStats.income) }}</span>
        </div>
      </div>
    </div>

    <!-- 最近账单 -->
    <div class="bg-primary rounded-lg shadow-sm border border-secondary transition-colors duration-300">
      <div class="p-4 sm:p-6 border-b border-muted">
        <div class="flex items-center justify-between">
          <h2 class="text-md sm:text-lg font-semibold text-text-primary transition-colors duration-300">本月账单：{{ billStore.curentMonthBills.length }}个</h2>
          <!-- <router-link to="/bills" class="text-sm text-info-text hover:text-info-hover transition-colors duration-200">
            搜索账单
          </router-link> -->
        </div>
      </div>

      <div class="sm:p-6">
        <LoadingSpinner v-if="billStore.loading" size="sm" text="加载中..." />

        <div v-else-if="billStore.curentMonthBills.length === 0" class="text-center py-8">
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

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 sm:gap-3">
          <BillCard v-for="bill in billStore.curentMonthBills" :key="bill.id" :bill="bill"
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
          <div class="text-sm text-text-secondary mt-1 flex justify-center flex-col">
            <span>{{ formatDate(selectedBill.date, 'YYYY-MM-DD') }}</span>
            <span v-if="formatDate(selectedBill.date, 'HH:mm:ss') !== '00:00:00'">{{ formatDate(selectedBill.date,
              'HH:mm:ss') }}</span>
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
import { useBillStore } from '@/stores/bill'
import { useStatisticsStore } from '@/stores/statistics'
import type { Bill } from '@/types'
import { formatAmount, formatDate, getBillTypeName } from '@/utils'
import BillCard from '@/components/BillCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseModal from '@/components/BaseModal.vue'
import BaseButton from '@/components/BaseButton.vue'

const router = useRouter()
const billStore = useBillStore()
const statisticsStore = useStatisticsStore()

const showBillDetailModal = ref(false)
const selectedBill = ref<Bill | null>(null)

// 本月结余是否为负数
const isNegativeBalance = computed(() => statisticsStore.overviewStats.balance < 0)

// 处理账单点击
function handleBillClick(bill: Bill) {
  selectedBill.value = bill
  showBillDetailModal.value = true
}

// 编辑账单
function handleEditBill(bill: Bill) {
  router.push(`/bills/edit/${bill.id}`)
}

// 页面初始化
onMounted(async () => {
  try {
    await Promise.all([
      billStore.fetchCurrentMonthBills(),
      statisticsStore.fetchOverviewStats(),
    ])
  } catch (error) {
    console.error('初始化数据失败:', error)
  }
})
</script>
