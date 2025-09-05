import { apiClient } from '@/utils/request'
import type { StatisticsData, MonthlyStats, TrendData, CategoryStats } from '@/types'

// 获取统计数据
export function getStatistics(startDate?: string, endDate?: string): Promise<StatisticsData> {
  const params = { startDate, endDate }
  return apiClient.get('/statistics', { params })
}

// 获取月度统计
export function getMonthlyStats(year?: number): Promise<MonthlyStats[]> {
  const params = year ? { year } : {}
  return apiClient.get('/statistics/monthly', { params })
}

// 获取趋势数据
export function getTrendData(days = 7): Promise<TrendData[]> {
  return apiClient.get('/statistics/trend', { params: { days } })
}

// 获取分类统计
export function getCategoryStatistics(
  type: 'expense' | 'income',
  startDate?: string,
  endDate?: string
): Promise<CategoryStats[]> {
  const params = { type, startDate, endDate }
  return apiClient.get('/statistics/categories', { params })
}

// 获取本月统计
export function getCurrentMonthStats(): Promise<{
  expense: number
  income: number
  balance: number
  expenseChange: number
  incomeChange: number
}> {
  return apiClient.get('/statistics/current-month')
}

// 获取年度统计
export function getYearlyStats(year?: number): Promise<{
  totalExpense: number
  totalIncome: number
  balance: number
  monthlyData: MonthlyStats[]
  topCategories: CategoryStats[]
}> {
  const params = year ? { year } : {}
  return apiClient.get('/statistics/yearly', { params })
}
