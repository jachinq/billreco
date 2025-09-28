import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { MonthlyStats, TrendData, CategoryStats, MonthlyAccetStats } from '@/types'
import * as statisticsApi from '@/api/statistics'

export const useStatisticsStore = defineStore('statistics', () => {
  // 状态
  const loading = ref(false)
  const overviewStats = ref({
    expense: 0,
    income: 0,
    balance: 0,
    bill_count: 0,
  })
  const monthlyAccetsStats = ref<MonthlyAccetStats[]>([])
  const monthlyStats = ref<MonthlyStats[]>([])
  const trendData = ref<TrendData[]>([])
  const categoryStats = ref<{
    first: {
      expense: CategoryStats[]
      income: CategoryStats[]
    },
    second: {
      expense: CategoryStats[]
      income: CategoryStats[]
    }
  }>({
    first: {
      expense: [],
      income: []
    },
    second: {
      expense: [],
      income: []
    }
  })

  // 获取概览
  async function fetchOverviewStats(startDate?: string, endDate?: string) {
    try {
      overviewStats.value = await statisticsApi.getCurrentMonthStats(startDate, endDate)
    } catch (error) {
      console.error('获取概览失败:', error)
    }
  }

  // 获取月度统计
  async function fetchMonthlyStats(year?: number) {
    loading.value = true
    try {
      monthlyStats.value = await statisticsApi.getMonthlyStats(year)
    } finally {
      loading.value = false
    }
  }

  // 获取趋势数据
  async function fetchTrendData(endDate?: string, days = 7) {
    try {
      trendData.value = await statisticsApi.getTrendData(endDate, days)
    } catch (error) {
      console.error('获取趋势数据失败:', error)
    }
  }

  // 获取分类统计
  async function fetchCategoryStats(startDate?: string, endDate?: string, first?: boolean) {
    loading.value = true
    try {
      const [expenseStats, incomeStats] = await Promise.all([
        statisticsApi.getCategoryStatistics('expense', startDate, endDate, first),
        statisticsApi.getCategoryStatistics('income', startDate, endDate, first)
      ])

      if (first) {
        categoryStats.value.first = {
          expense: expenseStats,
          income: incomeStats
        }
      } else {
        categoryStats.value.second = {
          expense: expenseStats,
          income: incomeStats
        }
      }
    } finally {
      loading.value = false
    }
  }

  // 获取年度统计
  async function fetchYearlyStats(year?: number) {
    loading.value = true
    try {
      const data = await statisticsApi.getYearlyStats(year)
      monthlyStats.value = data.monthlyData
      return data
    } finally {
      loading.value = false
    }
  }

  // 刷新所有统计数据
  async function refreshAllStats() {
    try {
      await Promise.all([
        fetchOverviewStats(),
        fetchTrendData(),
        fetchCategoryStats()
      ])
    } catch (error) {
      console.error('刷新统计数据失败:', error)
    }
  }

  // 计算同比/环比变化
  function calculateChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0
    return Math.round(((current - previous) / previous) * 100)
  }

  // 格式化统计数据用于图表
  function formatChartData(data: MonthlyStats[]): {
    labels: string[]
    datasets: Array<{
      label: string
      data: number[]
      backgroundColor: string
      borderColor: string
    }>
  } {
    const labels = data.map(item => item.month)
    const expenseData = data.map(item => item.expense)
    const incomeData = data.map(item => item.income)

    return {
      labels,
      datasets: [
        {
          label: '支出',
          data: expenseData,
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
          borderColor: 'rgba(255, 99, 132, 1)'
        },
        {
          label: '收入',
          data: incomeData,
          backgroundColor: 'rgba(54, 162, 235, 0.5)',
          borderColor: 'rgba(54, 162, 235, 1)'
        }
      ]
    }
  }

  // 获取月度资产统计
  async function getMonthlyAssetStats(): Promise<MonthlyAccetStats[]> {
    loading.value = true
    try {
      const data = await statisticsApi.getMonthlyAssetStats()
      monthlyAccetsStats.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  return {
    // 状态
    loading,
    overviewStats,
    monthlyStats,
    trendData,
    categoryStats,
    monthlyAccetsStats,

    // 方法
    fetchOverviewStats,
    fetchMonthlyStats,
    fetchTrendData,
    fetchCategoryStats,
    fetchYearlyStats,
    refreshAllStats,
    calculateChange,
    formatChartData,
    getMonthlyAssetStats,
  }
})
