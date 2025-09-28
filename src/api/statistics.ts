import { apiClient } from '@/utils/request'
import type { MonthlyStats, TrendData, CategoryStats } from '@/types'

// 获取月度统计
export function getMonthlyStats(year?: number): Promise<MonthlyStats[]> {
  const params = year ? { year } : {}
  return apiClient.get('/statistics/monthly', { params })
}

// 获取趋势数据
export function getTrendData(endDate? : string, days = 7): Promise<TrendData[]> {
  return apiClient.get('/statistics/trend', { params: { endDate, days } })
}

// 获取分类统计
export function getCategoryStatistics(
  type: 'expense' | 'income',
  startDate?: string,
  endDate?: string,
  first?: boolean,
): Promise<CategoryStats[]> {
  const params = { type, startDate, endDate, first }
  return apiClient.get('/statistics/categories', { params })
}

// 获取本月统计
export function getCurrentMonthStats(startDate?: string, endDate?: string): Promise<{
  expense: number
  income: number
  balance: number
  bill_count: number
}> {
  const params = { startDate, endDate }
  return apiClient.get('/statistics/overview', { params })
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

export function getMonthlyAssetStats() {
  return apiClient.get('/statistics/assets')
}
