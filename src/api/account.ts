import { apiClient } from '@/utils/request'
import type {
  Account,
  AccountFlowQueryParams,
  AccountFlowsResponse,
  AccountFormType,
} from '@/types'

// 获取账户列表
export function getAccounts(): Promise<Account[]> {
  return apiClient.get('/accounts')
}

// 获取账户详情
export function getAccount(id: string): Promise<Account> {
  return apiClient.get(`/accounts/${id}`)
}

// 创建账户
export function createAccount(data: AccountFormType): Promise<Account> {
  return apiClient.post('/accounts', data)
}

// 更新账户
export function updateAccount(id: string, data: Partial<AccountFormType>): Promise<Account> {
  return apiClient.put(`/accounts/${id}`, data)
}

// 删除账户
export function deleteAccount(id: string): Promise<void> {
  return apiClient.delete(`/accounts/${id}`)
}

// 获取账户余额
export function getAccountBalance(id: string): Promise<{ balance: number }> {
  return apiClient.get(`/accounts/${id}/balance`)
}

// 获取所有账户总资产
export function getTotalAssets(): Promise<{ total: number; accounts: Account[] }> {
  return apiClient.get('/accounts/assets')
}

// 获取账户流水列表（支持单账户或全账户审查）
export function getAccountFlows(
  params?: AccountFlowQueryParams
): Promise<AccountFlowsResponse> {
  return apiClient.get('/flows', { params })
}
