import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Category, CategoryForm } from '@/types'
import * as categoryApi from '@/api/category'

export const useCategoryStore = defineStore('category', () => {
  // 状态
  const categories = ref<Category[]>([])
  const loading = ref(false)

  // 计算属性
  const categoryMap = computed(() => {
    const map = new Map<string, Category>()
    categories.value.forEach(category => {
      map.set(category.id, category)
    })
    return map
  })

  const expenseCategories = computed(() => {
    return categories.value.filter(cat => cat.category_type === 'expense')
  })

  const incomeCategories = computed(() => {
    return categories.value.filter(cat => cat.category_type === 'income')
  })

  const categoryTree = computed(() => {
    const tree: Category[] = []
    const childMap = new Map<string, Category[]>()

    // 先收集所有子分类
    categories.value.forEach(category => {
      if (category.parent_id) {
        if (!childMap.has(category.parent_id)) {
          childMap.set(category.parent_id, [])
        }
        childMap.get(category.parent_id)!.push(category)
      }
    })

    // 构建树形结构
    categories.value.forEach(category => {
      if (!category.parent_id) {
        const categoryWithChildren = {
          ...category,
          children: childMap.get(category.id) || []
        }
        tree.push(categoryWithChildren)
      }
    })

    return tree
  })

  // 获取分类列表
  async function fetchCategories(type?: 'expense' | 'income') {
    loading.value = true
    try {
      categories.value = await categoryApi.getCategories(type)
      // console.log('获取分类列表成功', categories.value)
    } finally {
      loading.value = false
    }
  }

  // 创建分类
  async function createCategory(form: CategoryForm) {
    await categoryApi.createCategory(form)
    await fetchCategories()
  }

  // 更新分类
  async function updateCategory(id: string, form: Partial<CategoryForm>) {
    const updated = await categoryApi.updateCategory(id, form)
    const index = categories.value.findIndex(category => category.id === id)
    if (index !== -1) {
      categories.value[index] = updated
    }
    return updated
  }

  // 删除分类
  async function deleteCategory(id: string) {
    await categoryApi.deleteCategory(id)
    categories.value = categories.value.filter(category => category.id !== id)
  }

  // 根据ID获取分类
  function getCategoryById(id: string): Category | undefined {
    return categoryMap.value.get(id)
  }

  // 获取分类路径（父分类 > 子分类）
  function getCategoryPath(id: string): string {
    const category = getCategoryById(id)
    if (!category) return ''

    if (category.parent_id) {
      const parent = getCategoryById(category.parent_id)
      return parent ? `${parent.name} > ${category.name}` : category.name
    }

    return category.name
  }

  // 获取指定类型的分类选项（用于表单选择）
  function getCategoryOptions(type: 'expense' | 'income'): Array<{
    value: string
    label: string
    children?: Array<{ value: string; label: string }>
  }> {
    const filteredCategories = type === 'expense' ? expenseCategories.value : incomeCategories.value
    const tree = filteredCategories.filter(cat => !cat.parent_id).map(parent => ({
      value: parent.id,
      label: parent.name,
      children: filteredCategories
        .filter(cat => cat.parent_id === parent.id)
        .map(child => ({
          value: child.id,
          label: child.name
        }))
    }))

    return tree
  }

  return {
    // 状态
    categories,
    loading,
    
    // 计算属性
    categoryMap,
    expenseCategories,
    incomeCategories,
    categoryTree,
    
    // 方法
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    getCategoryPath,
    getCategoryOptions,
  }
})
