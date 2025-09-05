import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { StatisticsData, MonthlyStats, TrendData, CategoryStats } from '@/types'
import * as statisticsApi from '@/api/statistics'

export const useStatisticsStore = defineStore('statistics', () => {
  // 状态
  const loading = ref(false)
  const currentMonthStats = ref({
    expense: 0,
    income: 0,
    balance: 0,
    expenseChange: 0,
    incomeChange: 0
  })
  const monthlyStats = ref<MonthlyStats[]>([])
  const trendData = ref<TrendData[]>([])
  const categoryStats = ref<{
    expense: CategoryStats[]
    income: CategoryStats[]
  }>({
    expense: [],
    income: []
  })

  // 获取统计数据
  async function fetchStatistics(startDate?: string, endDate?: string) {
    loading.value = true
    try {
      const data = await statisticsApi.getStatistics(startDate, endDate)
      return data
    } finally {
      loading.value = false
    }
  }

  // 获取本月统计
  async function fetchCurrentMonthStats() {
    try {
      currentMonthStats.value = await statisticsApi.getCurrentMonthStats()
    } catch (error) {
      console.error('获取本月统计失败:', error)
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
  async function fetchTrendData(days = 7) {
    try {
      trendData.value = await statisticsApi.getTrendData(days)
    } catch (error) {
      console.error('获取趋势数据失败:', error)
    }
  }

  // 获取分类统计
  async function fetchCategoryStats(startDate?: string, endDate?: string) {
    loading.value = true
    try {
      const [expenseStats, incomeStats] = await Promise.all([
        statisticsApi.getCategoryStatistics('expense', startDate, endDate),
        statisticsApi.getCategoryStatistics('income', startDate, endDate)
      ])
      
      categoryStats.value = {
        expense: expenseStats,
        income: incomeStats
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
        fetchCurrentMonthStats(),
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

  return {
    // 状态
    loading,
    currentMonthStats,
    monthlyStats,
    trendData,
    categoryStats,
    
    // 方法
    fetchStatistics,
    fetchCurrentMonthStats,
    fetchMonthlyStats,
    fetchTrendData,
    fetchCategoryStats,
    fetchYearlyStats,
    refreshAllStats,
    calculateChange,
    formatChartData,
  }
})
