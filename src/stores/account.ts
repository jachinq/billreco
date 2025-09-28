import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Account, AccountFormType } from '@/types'
import * as accountApi from '@/api/account'

export const useAccountStore = defineStore('account', () => {
  // 状态
  const accounts = ref<Account[]>([])
  const loading = ref(false)
  const init = ref(false) // 是否初始化完成
  const totalAssets = ref(0)

  // 计算属性
  const accountMap = computed(() => {
    const map = new Map<string, Account>()
    accounts.value.forEach(account => {
      map.set(account.id, account)
    })
    return map
  })

  const accountsByType = computed(() => {
    const result: Record<string, Account[]> = {}
    accounts.value.forEach(account => {
      if (!result[account.account_type]) {
        result[account.account_type] = []
      }
      result[account.account_type].push(account)
    })
    return result
  })

  // 获取账户列表
  async function fetchAccounts() {
    if (init.value) return
    loading.value = true
    try {
      accounts.value = await accountApi.getAccounts()
      init.value = true
    } finally {
      loading.value = false
    }
  }

  // 获取总资产
  async function fetchTotalAssets() {
    loading.value = true
    try {
      const result = await accountApi.getTotalAssets()
      totalAssets.value = result.total
      // 同时更新账户列表
      accounts.value = result.accounts
    } finally {
      loading.value = false
    }
  }

  // 创建账户
  async function createAccount(form: AccountFormType) {
    const account = await accountApi.createAccount(form)
    accounts.value.push(account)
    init.value = false
    return account
  }

  // 更新账户
  async function updateAccount(id: string, form: Partial<AccountFormType>) {
    const updated = await accountApi.updateAccount(id, form)
    const index = accounts.value.findIndex(account => account.id === id)
    if (index !== -1) {
      accounts.value[index] = updated
    }
    init.value = false
    return updated
  }

  // 删除账户
  async function deleteAccount(id: string) {
    await accountApi.deleteAccount(id)
    accounts.value = accounts.value.filter(account => account.id !== id)
    init.value = false
  }

  // 根据ID获取账户
  function getAccountById(id: string): Account | undefined {
    return accountMap.value.get(id)
  }

  // 更新账户余额
  async function updateAccountBalance(id: string) {
    try {
      const result = await accountApi.getAccountBalance(id)
      const account = accounts.value.find(acc => acc.id === id)
      if (account) {
        account.balance = result.balance
      }
    } catch (error) {
      console.error('更新账户余额失败:', error)
    }
  }

  return {
    // 状态
    accounts,
    loading,
    totalAssets,
    
    // 计算属性
    accountMap,
    accountsByType,
    
    // 方法
    fetchAccounts,
    fetchTotalAssets,
    createAccount,
    updateAccount,
    deleteAccount,
    getAccountById,
    updateAccountBalance,
  }
})
