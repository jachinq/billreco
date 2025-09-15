import { apiClient } from '@/utils/request'
import type { Template, TemplateFormType, TemplateQueryParams, PaginatedResponse } from '@/types'

// 获取模板列表
export function getTemplates(params?: TemplateQueryParams): Promise<PaginatedResponse<Template>> {
  return apiClient.get('/templates', { params })
}

// 获取所有模板（不分页）
export function getAllTemplates(): Promise<Template[]> {
  return apiClient.get('/templates/all')
}

// 获取模板详情
export function getTemplate(id: string): Promise<Template> {
  return apiClient.get(`/templates/${id}`)
}

// 创建模板
export function createTemplate(data: TemplateFormType): Promise<Template> {
  return apiClient.post('/templates', data)
}

// 更新模板
export function updateTemplate(id: string, data: Partial<TemplateFormType>): Promise<Template> {
  return apiClient.put(`/templates/${id}`, data)
}

// 删除模板
export function deleteTemplate(id: string): Promise<void> {
  return apiClient.delete(`/templates/${id}`)
}

// 批量删除模板
export function deleteTemplates(ids: string[]): Promise<void> {
  return apiClient.delete('/templates/batch', { data: { ids } })
}

// 搜索模板
export function searchTemplates(keyword: string, params?: Partial<TemplateQueryParams>): Promise<Template[]> {
  return apiClient.get('/templates/search', { 
    params: { keyword, ...params } 
  })
}

// 根据账单类型获取模板
export function getTemplatesByType(bill_type: 'expense' | 'income' | 'transfer'): Promise<Template[]> {
  return apiClient.get('/templates/by-type', { params: { bill_type } })
}