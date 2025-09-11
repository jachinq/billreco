import { apiClient } from '@/utils/request'
import type { Bill, BillFormType, BillQueryParams, PaginatedResponse } from '@/types'

// 获取账单列表
export function getBills(params?: BillQueryParams): Promise<PaginatedResponse<Bill>> {
  return apiClient.get('/bills', { params })
}

// 获取账单详情
export function getBill(id: string): Promise<Bill> {
  return apiClient.get(`/bills/${id}`)
}

// 创建账单
export function createBill(data: BillFormType): Promise<Bill> {
  return apiClient.post('/bills', data)
}

// 更新账单
export function updateBill(id: string, data: Partial<BillFormType>): Promise<Bill> {
  return apiClient.put(`/bills/${id}`, data)
}

// 删除账单
export function deleteBill(id: string): Promise<void> {
  return apiClient.delete(`/bills/${id}`)
}

// 批量删除账单
export function deleteBills(ids: string[]): Promise<void> {
  return apiClient.delete('/bills/batch', { data: { ids } })
}

// 获取最近账单
export function getRecentBills(limit = 10): Promise<Bill[]> {
  return apiClient.get('/bills/recent', { params: { limit } })
}

// 搜索账单
export function searchBills(keyword: string, params?: Partial<BillQueryParams>): Promise<{
  bills: Bill[]
  stats: {
    total: number
    total_expense: number
    total_income: number
  }
}> {
  return apiClient.get('/bills/search', { 
    params: { keyword, ...params } 
  })
}
