import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Template, TemplateFormType, TemplateQueryParams } from '@/types'
import * as templateApi from '@/api/template'

export const useTemplateStore = defineStore('template', () => {
  // 状态
  const templates = ref<Template[]>([])
  const allTemplates = ref<Template[]>([])
  const loading = ref(false)
  const searchLoading = ref(false)
  const pagination = ref({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0
  })

  // 计算属性
  const templateMap = computed(() => {
    const map = new Map<string, Template>()
    templates.value.forEach(template => {
      map.set(template.id, template)
    })
    return map
  })

  // 按类型分组的模板
  const templatesByType = computed(() => {
    const groups = {
      expense: [] as Template[],
      income: [] as Template[],
      transfer: [] as Template[]
    }
    
    allTemplates.value.forEach(template => {
      groups[template.bill_type].push(template)
    })
    
    return groups
  })


  // 获取所有模板（不分页）
  async function fetchAllTemplates() {
    loading.value = true
    try {
      allTemplates.value = await templateApi.getAllTemplates()
    } catch (error) {
      console.error('获取所有模板失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 创建模板
  async function createTemplate(form: TemplateFormType) {
    const template = await templateApi.createTemplate(form)
    templates.value.unshift(template) // 添加到列表开头
    allTemplates.value.unshift(template) // 同时更新全部模板列表
    return template
  }

  // 更新模板
  async function updateTemplate(id: string, form: Partial<TemplateFormType>) {
    const updated = await templateApi.updateTemplate(id, form)
    
    // 更新分页列表
    const index = templates.value.findIndex(template => template.id === id)
    if (index !== -1) {
      templates.value[index] = updated
    }
    
    // 更新全部模板列表
    const allIndex = allTemplates.value.findIndex(template => template.id === id)
    if (allIndex !== -1) {
      allTemplates.value[allIndex] = updated
    }
    
    return updated
  }

  // 删除模板
  async function deleteTemplate(id: string) {
    await templateApi.deleteTemplate(id)
    templates.value = templates.value.filter(template => template.id !== id)
    allTemplates.value = allTemplates.value.filter(template => template.id !== id)
  }

  // 批量删除模板
  async function deleteTemplates(ids: string[]) {
    await templateApi.deleteTemplates(ids)
    templates.value = templates.value.filter(template => !ids.includes(template.id))
    allTemplates.value = allTemplates.value.filter(template => !ids.includes(template.id))
  }

  // 搜索模板
  async function searchTemplates(keyword: string, params?: Partial<TemplateQueryParams>) {
    searchLoading.value = true
    try {
      const result = await templateApi.searchTemplates(keyword, params)
      return result
    } finally {
      searchLoading.value = false
    }
  }

  // 根据ID获取模板
  function getTemplateById(id: string): Template | undefined {
    return templateMap.value.get(id)
  }

  // 从API获取模板详情
  async function fetchTemplateById(id: string): Promise<Template> {
    const template = await templateApi.getTemplate(id)
    
    // 更新到本地缓存
    const index = templates.value.findIndex(t => t.id === id)
    if (index !== -1) {
      templates.value[index] = template
    } else {
      templates.value.push(template)
    }
    
    const allIndex = allTemplates.value.findIndex(t => t.id === id)
    if (allIndex !== -1) {
      allTemplates.value[allIndex] = template
    } else {
      allTemplates.value.push(template)
    }
    
    return template
  }

  // 根据账单类型获取模板
  async function fetchTemplatesByType(bill_type: 'expense' | 'income' | 'transfer') {
    try {
      const result = await templateApi.getTemplatesByType(bill_type)
      return result
    } catch (error) {
      console.error(`获取${bill_type}类型模板失败:`, error)
      return []
    }
  }

  // 清空模板列表
  function clearTemplates() {
    templates.value = []
    pagination.value = {
      page: 1,
      pageSize: 20,
      total: 0,
      totalPages: 0
    }
  }

  // 更新分页信息
  function updatePagination(page: number, pageSize?: number) {
    pagination.value.page = page
    if (pageSize) {
      pagination.value.pageSize = pageSize
    }
  }

  return {
    // 状态
    templates,
    allTemplates,
    loading,
    searchLoading,
    pagination,
    
    // 计算属性
    templateMap,
    templatesByType,
    
    // 方法
    fetchAllTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    deleteTemplates,
    searchTemplates,
    getTemplateById,
    fetchTemplateById,
    fetchTemplatesByType,
    clearTemplates,
    updatePagination,
  }
})