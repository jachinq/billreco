import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Bill, BillFormType, BillQueryParams, PaginatedResponse } from '@/types'
import * as billApi from '@/api/bill'

export const useBillStore = defineStore('bill', () => {
  // 状态
  const bills = ref<Bill[]>([])
  const recentBills = ref<Bill[]>([])
  const loading = ref(false)
  const searchLoading = ref(false)
  const pagination = ref({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0
  })

  // 计算属性
  const billMap = computed(() => {
    const map = new Map<string, Bill>()
    bills.value.forEach(bill => {
      map.set(bill.id, bill)
    })
    return map
  })

  // 获取账单列表
  async function fetchBills(params?: BillQueryParams) {
    loading.value = true
    try {
      const result: PaginatedResponse<Bill> = await billApi.getBills(params)
      bills.value = result.list
      pagination.value = {
        page: result.page,
        pageSize: result.pageSize,
        total: result.total,
        totalPages: result.totalPages
      }
      return result
    } finally {
      loading.value = false
    }
  }

  // 获取最近账单
  async function fetchRecentBills(limit = 10) {
    try {
      recentBills.value = await billApi.getRecentBills(limit)
    } catch (error) {
      console.error('获取最近账单失败:', error)
    }
  }

  // 创建账单
  async function createBill(form: BillFormType) {
    const bill = await billApi.createBill(form)
    bills.value.unshift(bill) // 添加到列表开头
    
    // 同时更新最近账单
    recentBills.value.unshift(bill)
    if (recentBills.value.length > 10) {
      recentBills.value = recentBills.value.slice(0, 10)
    }
    
    return bill
  }

  // 更新账单
  async function updateBill(id: string, form: Partial<BillFormType>) {
    const updated = await billApi.updateBill(id, form)
    
    // 更新主列表
    const index = bills.value.findIndex(bill => bill.id === id)
    if (index !== -1) {
      bills.value[index] = updated
    }
    
    // 更新最近账单列表
    const recentIndex = recentBills.value.findIndex(bill => bill.id === id)
    if (recentIndex !== -1) {
      recentBills.value[recentIndex] = updated
    }
    
    return updated
  }

  // 删除账单
  async function deleteBill(id: string) {
    await billApi.deleteBill(id)
    bills.value = bills.value.filter(bill => bill.id !== id)
    recentBills.value = recentBills.value.filter(bill => bill.id !== id)
  }

  // 批量删除账单
  async function deleteBills(ids: string[]) {
    await billApi.deleteBills(ids)
    bills.value = bills.value.filter(bill => !ids.includes(bill.id))
    recentBills.value = recentBills.value.filter(bill => !ids.includes(bill.id))
  }

  // 搜索账单
  async function searchBills(keyword: string, params?: Partial<BillQueryParams>) {
    searchLoading.value = true
    try {
      const result = await billApi.searchBills(keyword, params)
      return result
    } finally {
      searchLoading.value = false
    }
  }

  // 根据ID获取账单
  function getBillById(id: string): Bill | undefined {
    return billMap.value.get(id)
  }

  // 从API获取账单详情
  async function fetchBillById(id: string): Promise<Bill> {
    const bill = await billApi.getBill(id)
    
    // 更新到本地缓存
    const index = bills.value.findIndex(b => b.id === id)
    if (index !== -1) {
      bills.value[index] = bill
    } else {
      bills.value.push(bill)
    }
    
    return bill
  }

  // 清空账单列表
  function clearBills() {
    bills.value = []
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
    bills,
    recentBills,
    loading,
    searchLoading,
    pagination,
    
    // 计算属性
    billMap,
    
    // 方法
    fetchBills,
    fetchRecentBills,
    createBill,
    updateBill,
    deleteBill,
    deleteBills,
    searchBills,
    getBillById,
    fetchBillById,
    clearBills,
    updatePagination,
  }
})
