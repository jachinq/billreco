import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Bill, BillFormType, BillQueryParams, TopBill } from '@/types'
import * as billApi from '@/api/bill'
import { addDay, getMonthEnd, getMonthStart } from '@/utils'

export const useBillStore = defineStore('bill', () => {
  // 状态
  const bills = ref<Bill[]>([])
  const topBills = ref<TopBill>({expense: [], income: []})
  const curentMonthBills = ref<Bill[]>([])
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

  // 获取当月账单列表
  async function fetchCurrentMonthBills() {
    searchLoading.value = true
    try {
      const params: BillQueryParams = {
        startDate: getMonthStart(),
        endDate: addDay(getMonthEnd(), 1),
        page: 1,
        pageSize: -1
      }
      const result = await billApi.searchBills(params)
      curentMonthBills.value = result.bills
      return result
    } finally {
      searchLoading.value = false
    }
  }

  // 创建账单
  async function createBill(form: BillFormType) {
    const bill = await billApi.createBill(form)
    bills.value.unshift(bill) // 添加到列表开头
    
    // 同时更新最近账单
    curentMonthBills.value.unshift(bill)
    if (curentMonthBills.value.length > 10) {
      curentMonthBills.value = curentMonthBills.value.slice(0, 10)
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
    const recentIndex = curentMonthBills.value.findIndex(bill => bill.id === id)
    if (recentIndex !== -1) {
      curentMonthBills.value[recentIndex] = updated
    }
    
    return updated
  }

  // 删除账单
  async function deleteBill(id: string) {
    await billApi.deleteBill(id)
    bills.value = bills.value.filter(bill => bill.id !== id)
    curentMonthBills.value = curentMonthBills.value.filter(bill => bill.id !== id)
  }

  // 批量删除账单
  async function deleteBills(ids: string[]) {
    await billApi.deleteBills(ids)
    bills.value = bills.value.filter(bill => !ids.includes(bill.id))
    curentMonthBills.value = curentMonthBills.value.filter(bill => !ids.includes(bill.id))
  }

  // 获取top账单
  async function fetchTopBills(params?: Partial<BillQueryParams>) {
      const result = await billApi.getTopBills(params);
      topBills.value = result;
  }

  // 搜索账单
  async function searchBills(params?: Partial<BillQueryParams>) {
    searchLoading.value = true
    try {
      const result = await billApi.searchBills(params)
      bills.value = result.bills;
      pagination.value = {
        page: params?.page || 1,
        pageSize: params?.pageSize || 10,
        total: result.stats.total,
        totalPages: Math.ceil(result.stats.total / (params?.pageSize || 10))
      }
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

  return {
    // 状态
    bills,
    curentMonthBills,
    loading,
    searchLoading,
    pagination,
    topBills,
    
    // 计算属性
    billMap,
    
    // 方法
    searchBills,
    fetchBillById,
    fetchCurrentMonthBills,
    fetchTopBills,
    createBill,
    updateBill,
    deleteBill,
    deleteBills,
    getBillById,
    clearBills,
  }
})
