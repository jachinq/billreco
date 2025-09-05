import { apiClient } from '@/utils/request'
import type { Category, CategoryForm, Bill, PaginatedResponse, BillQueryParams } from '@/types'

// 获取分类列表
export function getCategories(type?: 'expense' | 'income'): Promise<Category[]> {
  const params = type ? { type } : {}
  return apiClient.get('/categories', { params })
}

// 获取分类详情
export function getCategory(id: string): Promise<Category> {
  return apiClient.get(`/categories/${id}`)
}

// 创建分类
export function createCategory(data: CategoryForm): Promise<Category> {
  return apiClient.post('/categories', data)
}

// 更新分类
export function updateCategory(id: string, data: Partial<CategoryForm>): Promise<Category> {
  return apiClient.put(`/categories/${id}`, data)
}

// 删除分类
export function deleteCategory(id: string): Promise<void> {
  return apiClient.delete(`/categories/${id}`)
}

// 获取分类统计
export function getCategoryStats(startDate?: string, endDate?: string): Promise<{
  expense: Array<{ categoryId: string; categoryName: string; amount: number }>
  income: Array<{ categoryId: string; categoryName: string; amount: number }>
}> {
  const params = { startDate, endDate }
  return apiClient.get('/categories/stats', { params })
}

// 获取分类下的账单列表
export function getCategoryBills(categoryId: string, params?: Partial<BillQueryParams>): Promise<PaginatedResponse<Bill>> {
  return apiClient.get(`/categories/${categoryId}/bills`, { params })
}

// 转移分类下的账单到另一个分类
export function transferCategoryBills(fromCategoryId: string, toCategoryId: string): Promise<{
  transferCount: number
  message: string
}> {
  return apiClient.post(`/categories/${fromCategoryId}/transfer`, {
    toCategoryId
  })
}

// 获取分类统计详情（包含子分类统计）
export function getCategoryStatDetail(categoryId: string, startDate?: string, endDate?: string): Promise<{
  category: Category
  totalAmount: number
  billCount: number
  childrenStats?: Array<{
    categoryId: string
    categoryName: string
    amount: number
    billCount: number
  }>
  recentBills: Bill[]
}> {
  const params = { startDate, endDate }
  return apiClient.get(`/categories/${categoryId}/stat-detail`, { params })
}
