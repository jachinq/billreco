<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- 本月统计卡片 -->
    <div
      class="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">

      <div v-for="item in stats" class="flex flex-col items-center bg-primary py-2 sm:py-4 rounded-lg">
        <span class="text-text-secondary font-medium text-sm sm:text-md">{{ item.label }}</span>
        <span class="font-bold text-lg sm:text-2xl" :class="item.textColor">
          {{ item.value }}
        </span>
      </div>

    </div>

    <!-- 最近账单 -->
    <div class="bg-primary rounded-lg shadow-sm border border-secondary transition-colors duration-300">
      <!-- <div class="p-4 sm:p-6 border-b border-muted">
        <div class="flex items-center justify-between">
          <h2 class="text-md sm:text-lg font-semibold text-text-primary transition-colors duration-300">本月账单：{{ billStore.curentMonthBills.length }}个</h2>
        </div>
      </div> -->

      <div class="sm:p-6">
        <LoadingSpinner v-if="billStore.searchLoading" size="sm" text="加载中..." />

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

        <!-- <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 sm:gap-3"> -->
        <!-- <BillCard v-for="bill in billStore.curentMonthBills" :key="bill.id" :bill="bill"
            @click="handleBillClick" /> -->
        <BillList :bills="billStore.curentMonthBills" />
        <!-- </div> -->
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBillStore } from '@/stores/bill'
import { useStatisticsStore } from '@/stores/statistics'
import { formatAmount } from '@/utils'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseButton from '@/components/BaseButton.vue'
import BillList from '@/components/BillList.vue'

const router = useRouter()
const billStore = useBillStore()
const statisticsStore = useStatisticsStore()

// 本月结余是否为负数
const isNegativeBalance = computed(() => statisticsStore.overviewStats.balance < 0)

const stats = computed(() => {
  return [
    {
      label: '本月结余' + (isNegativeBalance.value ? '🤣' : '🎉'),
      value: formatAmount(statisticsStore.overviewStats.balance),
      textColor: isNegativeBalance.value ? 'text-error-text' : 'text-success-text'
    },
    {
      label: '本月账单',
      value: billStore.curentMonthBills.length + '个',
      textColor: 'text-info-text'
    },
    {
      label: '本月支出',
      value: formatAmount(statisticsStore.overviewStats.expense),
      textColor: 'text-error-text'
    },
    {
      label: '本月收入',
      value: formatAmount(statisticsStore.overviewStats.income),
      textColor: 'text-success-text'
    },
  ]
})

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
