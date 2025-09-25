import { apiClient } from '@/utils/request'
import type { Bill, BillFormType, BillQueryParams, TopBill } from '@/types'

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

// 获取 top 账单
export function getTopBills(params?: Partial<BillQueryParams>): Promise<TopBill> {
  return apiClient.get('/bills/top', { params })
}

// 搜索账单
export function searchBills(params?: Partial<BillQueryParams>): Promise<{
  bills: Bill[]
  stats: {
    total: number
    total_expense: number
    total_income: number
  }
}> {
  return apiClient.get('/bills/search', { params })
}
