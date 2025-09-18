<template>
  <div class="space-y-6 mb-10">
    <!-- 页面标题和筛选 -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-text-primary">统计分析</h1>
        <p class="text-text-secondary">查看您的财务数据分析</p>
      </div>

      <!-- 时间筛选 -->
      <div class="mt-4 sm:mt-0 flex items-center space-x-4">
        <BaseSelect v-model="selectedPeriod" :options="periodOptions" size="sm" @change="handlePeriodChange" />
        <div v-if="selectedPeriod === 'custom'" class="flex items-center space-x-2">
          <BaseInput v-model="customStartDate" type="date" size="sm" @change="handleCustomDateChange" />
          <span class="text-text-muted">至</span>
          <BaseInput v-model="customEndDate" type="date" size="sm" @change="handleCustomDateChange" />
        </div>
      </div>
    </div>

    <!-- 概览统计卡片 -->
    <div class="bg-primary rounded-lg shadow-sm border border-secondary">
      <div class="p-6 border-b border-muted">
        <h2 class="text-lg font-semibold text-text-secondary">概览</h2>
      </div>

      <div class="p-6 grid grid-cols-2 gap-4">
        <div v-for="item in overviewStats" class="flex gap-2">
          <span>{{ item.name }}</span>
          <span :class="valueColorClass(item)">{{ item.type === 'neutral' ? item.value : formatAmount(item.value)
          }}</span>
        </div>
      </div>
    </div>

    <!-- 图表分析 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 月度趋势图 -->
      <ChartCard title="月度收支趋势" type="line" :data="monthlyTrendData" :options="lineChartOptions">
        <!-- <template #actions>
          <BaseButton type="secondary" size="sm" @click="exportMonthlyData">
            导出数据
          </BaseButton>
        </template> -->
      </ChartCard>

      <!-- 支出分类饼图 -->
      <ChartCard title="支出分类分布" type="doughnut" :data="expenseCategoryData" :options="pieChartOptions">
        <template #legend>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div v-for="(category, _index) in categoryStats.first.expense" :key="category.categoryId"
              class="flex items-center space-x-2">
              <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: category.color }"></div>
              <span class="truncate">{{ category.category_name }}</span>
              <span class="text-text-muted">{{ category.percentage }}</span>
            </div>
          </div>
        </template>
      </ChartCard>

      <!-- 支出分类柱状图 -->
      <ChartCard title="收入分类对比" type="bar" :data="secondCategoryData" :options="barChartOptions" />

      <!-- 近7天趋势图 -->
      <div class="bg-primary rounded-lg shadow-sm border border-secondary">
        <div class="p-6 border-b border-muted">
          <h2 class="text-lg font-semibold text-text-secondary">近7天趋势</h2>
        </div>

        <div class="p-6">
          <ChartCard title="" type="line" :data="trendChartData" :options="trendChartOptions" :height="200" />
        </div>
      </div>

      <!-- 日均支出趋势 -->
      <ChartCard title="日均支出趋势" type="line" :data="dailyTrendData" :options="lineChartOptions" />
    </div>

    <!-- 详细分类统计 -->
    <div class="bg-primary rounded-lg shadow-sm border border-secondary">
      <div class="p-6 border-b border-muted">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-text-secondary">分类详细统计</h2>
          <div class="flex items-center space-x-2">
            <button v-for="type in ['expense', 'income']" :key="type" :class="[
              'px-3 py-1 text-sm rounded-md transition-colors',
              activeTab === type
                ? 'bg-info-bg text-info-text'
                : 'text-text-secondary hover:text-text-muted'
            ]" @click="activeTab = (type as 'expense' | 'income')">
              {{ type === 'expense' ? '支出' : '收入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="p-6">
        <LoadingSpinner v-if="statisticsStore.loading" size="sm" text="加载中..." />

        <div v-else-if="currentCategoryStats.length === 0" class="text-center py-8">
          <p class="text-text-muted">暂无{{ activeTab === 'expense' ? '支出' : '收入' }}数据</p>
        </div>

        <div v-else class="space-y-4">
          <div v-for="category in currentCategoryStats" :key="category.categoryId"
            class="flex items-center justify-between p-4 bg-card-primary rounded-lg">
            <div class="flex items-center space-x-3">
              <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: category.color }"></div>
              <span class="font-medium">{{ category.category_name }}</span>
            </div>
            <div class="text-right">
              <div class="font-semibold">{{ formatAmount(category.amount) }}</div>
              <div class="text-sm text-gray-500">{{ category.percentage }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 账单排行榜 -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- 最大支出 -->
      <div class="bg-primary rounded-lg shadow-sm border border-secondary p-6">
        <h3 class="text-lg font-semibold text-text-secondary mb-4">最大支出记录</h3>
        <div v-if="topExpenses.length > 0" class="space-y-3">
          <div v-for="(bill, index) in topExpenses" :key="bill.id" class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div
                class="w-6 h-6 bg-error-bg text-error-text rounded-full flex items-center justify-center text-xs font-bold">
                {{ index + 1 }}
              </div>
              <div>
                <div class="font-medium">{{ bill.category?.name || '未分类' }}</div>
                <div class="text-xs text-text-muted">{{ formatDate(bill.date, 'MM-DD') }}</div>
              </div>
            </div>
            <div class="text-error-text font-semibold">
              {{ formatAmount(bill.amount) }}
            </div>
          </div>
        </div>
        <div v-else class="text-center text-text-muted py-4">
          暂无支出记录
        </div>
      </div>

      <!-- 最大收入 -->
      <div class="bg-primary rounded-lg shadow-sm border border-secondary p-6">
        <h3 class="text-lg font-semibold text-text-secondary mb-4">最大收入记录</h3>
        <div v-if="topIncomes.length > 0" class="space-y-3">
          <div v-for="(bill, index) in topIncomes" :key="bill.id" class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div
                class="w-6 h-6 bg-success-bg text-success-text rounded-full flex items-center justify-center text-xs font-bold">
                {{ index + 1 }}
              </div>
              <div>
                <div class="font-medium">{{ bill.category?.name || '未分类' }}</div>
                <div class="text-xs text-text-muted">{{ formatDate(bill.date, 'MM-DD') }}</div>
              </div>
            </div>
            <div class="text-success-text font-semibold">
              {{ formatAmount(bill.amount) }}
            </div>
          </div>
        </div>
        <div v-else class="text-center text-text-muted py-4">
          暂无收入记录
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useStatisticsStore } from '@/stores/statistics'
import { useBillStore } from '@/stores/bill'
import { formatAmount, formatDate, getMonthStart, getMonthEnd } from '@/utils'
import dayjs from 'dayjs'

import ChartCard from '@/components/ChartCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseSelect from '@/components/BaseSelect.vue'
import BaseInput from '@/components/BaseInput.vue'
import { useThemeStore } from '@/stores'

const statisticsStore = useStatisticsStore()
const billStore = useBillStore()
const themeStore = useThemeStore();

const selectedPeriod = ref('thisMonth')
const customStartDate = ref('')
const customEndDate = ref('')
const activeTab = ref<'expense' | 'income'>('expense')

// 时间周期选项
const periodOptions = [
  { value: 'thisMonth', label: '本月' },
  { value: 'lastMonth', label: '上月' },
  { value: 'thisYear', label: '今年' },
  { value: 'lastYear', label: '去年' },
  { value: 'all', label: '全部' },
  { value: 'custom', label: '自定义' }
]

// 概览统计数据
interface OverviewStat {
  name: string
  value: number
  type: 'expense' | 'income' | 'balance' | 'neutral' | string
}
const overviewStats = computed(() => (
  [
    { name: '总支出', value: statisticsStore.overviewStats.expense || 0, type: 'expense' },
    { name: '总收入', value: statisticsStore.overviewStats.income || 0, type: 'income' },
    { name: '总余额', value: statisticsStore.overviewStats.balance || 0, type: 'balance' },
    { name: '账单数', value: statisticsStore.overviewStats.bill_count || 0, type: 'neutral' }
  ]
))
const valueColorClass = (item: OverviewStat) => {
  switch (item.type) {
    case 'expense':
      return 'text-error-text'
    case 'income':
      return 'text-green-600'
    case 'balance':
      return item.value >= 0 ? 'text-green-600' : 'text-error-text'
    default:
      return 'text-info-text'
  }
}

// 分类统计数据
const categoryStats = computed(() => statisticsStore.categoryStats)

// 当前激活选项卡的分类统计
const currentCategoryStats = computed(() => {
  return categoryStats.value.first[activeTab.value] || []
})

// 月度趋势图数据
const monthlyTrendData = computed(() => {
  if (!statisticsStore.monthlyStats) return null

  return {
    labels: statisticsStore.monthlyStats.map(item => item.month),
    datasets: [
      {
        label: '支出',
        data: statisticsStore.monthlyStats.map(item => item.expense),
        borderColor: themeStore.chart.expense,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.1
      },
      {
        label: '收入',
        data: statisticsStore.monthlyStats.map(item => item.income),
        borderColor: themeStore.chart.income,
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.1
      }
    ]
  }
})

// 支出分类饼图数据
const expenseCategoryData = computed(() => {
  const expenses = categoryStats.value.first.expense
  if (!expenses) return null

  return {
    labels: expenses.map(item => item.category_name),
    datasets: [{
      data: expenses.map(item => item.amount),
      backgroundColor: expenses.map(item => item.color),
      borderWidth: 2,
      borderColor: themeStore.chart.border,
      hoverOffset: 20,
    }]
  }
})
// 支出分类直方图数据
const secondCategoryData = computed(() => {
  const expenses = categoryStats.value.second.expense
  if (!expenses) return null

  return {
    labels: expenses.map(item => item.category_name),
    datasets: [{
      data: expenses.map(item => item.amount),
      backgroundColor: expenses.map(item => item.color),
      borderWidth: 2,
      borderColor: themeStore.chart.border,
      hoverOffset: 20,
    }]
  }
})

// 收入分类柱状图数据
// const incomeCategoryData = computed(() => {
//   const incomes = categoryStats.value.income
//   if (!incomes.length) return null

//   return {
//     labels: incomes.map(item => item.categoryName),
//     datasets: [{
//       label: '收入金额',
//       data: incomes.map(item => item.amount),
//       backgroundColor: incomes.map(item => item.color),
//       borderWidth: 1,
//       borderColor: '#fff'
//     }]
//   }
// })

// 日均支出趋势数据
const dailyTrendData = computed(() => {
  if (!statisticsStore.trendData) return null

  return {
    labels: statisticsStore.trendData.map(item => dayjs(item.date).format('MM/DD')),
    datasets: [{
      label: '日均支出',
      data: statisticsStore.trendData.map(item => item.expense),
      borderColor: themeStore.chart.expense,
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      tension: 0.1,
      fill: true
    }]
  }
})

// 7日趋势图表数据
const trendChartData = computed(() => {
  if (!statisticsStore.trendData) return null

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
        borderColor: themeStore.chart.expense,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.1
      },
      {
        label: '收入',
        data: incomeData,
        borderColor: themeStore.chart.income,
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
        color: themeStore.chart.grid,
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
}

// 最大支出记录
const topExpenses = computed(() => {
  return billStore.bills
    .filter(bill => bill.bill_type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
})

// 最大收入记录
const topIncomes = computed(() => {
  return billStore.bills
    .filter(bill => bill.bill_type === 'income')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
})

// 图表配置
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

const pieChartOptions = {
  responsive: true,
  plugins: {
    legend: {
      display: false,
    },
  },
}

const barChartOptions = {
  indexAxis: 'y',
  responsive: true,
  plugins: {
    // datalabels: {
    //   formatter: (value: number, context: any) => {
    //     const total = context.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0)
    //     const percentage = Math.round((value / total) * 100)
    //     console.log(percentage)
    //     return `${percentage}%`
    //   }
    // },
    legend: {
      display: false,
    },
  },
  scales: {
    x: {
      beginAtZero: true,
    },
  },
}

// 处理时间周期变化
function handlePeriodChange() {
  if (selectedPeriod.value === 'all') {
    return fetchStatistics()
  }
  let startDate = ''
  let endDate = ''

  switch (selectedPeriod.value) {
    case 'thisMonth':
      startDate = getMonthStart()
      endDate = getMonthEnd()
      break
    case 'lastMonth':
      startDate = dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
      endDate = dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
      break
    case 'thisYear':
      startDate = dayjs().startOf('year').format('YYYY-MM-DD')
      endDate = dayjs().endOf('year').format('YYYY-MM-DD')
      break
    case 'lastYear':
      startDate = dayjs().subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
      endDate = dayjs().subtract(1, 'year').endOf('year').format('YYYY-MM-DD')
      break
  }

  if (startDate && endDate) {
    fetchStatistics(startDate, endDate)
  }
}

// 处理自定义日期变化
function handleCustomDateChange() {
  if (customStartDate.value && customEndDate.value) {
    fetchStatistics(customStartDate.value, customEndDate.value)
  }
}

// 获取统计数据
async function fetchStatistics(startDate?: string, endDate?: string) {
  const trendDate = selectedPeriod.value === 'thisMonth' || selectedPeriod.value === 'thisYear' ? formatDate(new Date()) : endDate
  try {
    await Promise.all([
      statisticsStore.fetchCategoryStats(startDate, endDate, true), // 分类统计数据
      statisticsStore.fetchCategoryStats(startDate, endDate), // 分类统计数据
      statisticsStore.fetchMonthlyStats(), // 月度趋势数据
      statisticsStore.fetchOverviewStats(startDate, endDate), // 概览统计数据
      statisticsStore.fetchTrendData(trendDate), // 近7天趋势
      billStore.fetchBills({
        startDate, endDate,
        page: 1,
        pageSize: -1
      })
    ])
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 监听激活选项卡变化
watch(activeTab, () => {
  // 可以在这里添加额外的数据加载逻辑
})

// 页面初始化
onMounted(() => {
  handlePeriodChange()
})
</script>
