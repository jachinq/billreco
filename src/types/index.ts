// 基础类型定义

// 用户相关类型
export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  created_at: string
}

// 账户类型
export interface Account {
  id: string
  name: string
  account_type: 'bank' | 'cash' | 'credit' | 'alipay' | 'wechat' | 'other'
  balance: number
  color: string
  description?: string
  created_at: string
  updated_at: string
}

// 账户类型记录
export interface AccountRecord {
  id: string
  name: string
  description?: string
  balance: number
  date: string
  created_at: string
}

// 分类类型
export interface Category {
  id: string
  name: string
  category_type: 'expense' | 'income'
  icon: string
  color: string
  parent_id?: string
  children?: Category[]
  created_at: string
  updated_at: string
  sort: number
}

// 账单类型
export interface Bill {
  id: string
  bill_type: 'expense' | 'income' | 'transfer'
  amount: number
  category_id?: string
  category?: Category
  account_id: string
  account?: Account
  target_account_id?: string // 转账目标账户
  target_account?: Account
  description?: string
  date: string
  created_at: string
  updated_at: string
}

// 统计相关类型
export interface CategoryStats {
  parent_category_id: number
  category_id: number
  category_name: string
  amount: number
  percentage: string
  color: string
  bills: Bill[]
  showDetail?: boolean
}

export interface MonthlyStats {
  month: string
  expense: number
  income: number
  balance: number
}

export interface MonthlyAccetStats {
  month: string
  balance: number
  accounts: AccountRecord[]
}

export interface TrendData {
  date: string
  expense: number
  income: number
}

// API响应类型
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 分页类型
export interface PaginationParams {
  page?: number
  pageSize?: number
}

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// 查询参数类型
export interface BillQueryParams extends PaginationParams {
  bill_type?: 'expense' | 'income' | 'transfer'
  categoryId?: string
  accountId?: string
  startDate?: string
  endDate?: string
  keyword?: string
  date_range?: number
}

// 表单类型
export interface ServerForm {
  local_server: string
  online_server: string
}

export interface LoginForm {
  username: string
  password: string
  remember: boolean
}

export interface RegisterForm {
  username: string
  email: string
  password: string
  confirm_password: string
}

export interface BillFormType {
  bill_type: 'expense' | 'income' | 'transfer'
  amount: number | string
  category_id?: string | number
  account_id: number | string
  target_account_id?: number | string
  description?: string
  date: string
}

export interface AccountFormType {
  name: string
  account_type: 'bank' | 'cash' | 'credit' | 'alipay' | 'wechat' | 'other' | string
  balance: number | string
  color: string
  description?: string
}

export interface CategoryForm {
  name: string
  category_type: 'expense' | 'income'  // 与Category接口保持一致
  icon: string
  color: string
  parent_id?: string
  sort: number
}

// 模板相关类型
export interface Template {
  id: string
  name: string
  description?: string
  bill_type: 'expense' | 'income' | 'transfer'
  amount?: number
  category_id?: string
  category?: Category
  account_id?: string
  account?: Account
  target_account_id?: string
  target_account?: Account
  created_at: string
  updated_at: string
}

export interface TemplateFormType {
  name: string
  description?: string
  bill_type: 'expense' | 'income' | 'transfer'
  amount?: number | string
  category_id?: string
  account_id?: number | string
  target_account_id?: number | string
}

export interface TemplateQueryParams extends PaginationParams {
  bill_type?: 'expense' | 'income' | 'transfer'
  keyword?: string
}

export interface TopBill {
  expense: Bill[],
  income: Bill[],
}