// 基础类型定义

// 用户相关类型
export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  createdAt: string
}

// 账户类型
export interface Account {
  id: string
  name: string
  type: 'bank' | 'cash' | 'credit' | 'alipay' | 'wechat' | 'other'
  balance: number
  color: string
  description?: string
  createdAt: string
  updatedAt: string
}

// 分类类型
export interface Category {
  id: string
  name: string
  type: 'expense' | 'income'
  icon: string
  color: string
  parentId?: string
  children?: Category[]
  createdAt: string
  updatedAt: string
}

// 账单类型
export interface Bill {
  id: string
  type: 'expense' | 'income' | 'transfer'
  amount: number
  categoryId?: string
  category?: Category
  accountId: string
  account?: Account
  targetAccountId?: string // 转账目标账户
  targetAccount?: Account
  description?: string
  date: string
  createdAt: string
  updatedAt: string
}

// 统计相关类型
export interface StatisticsData {
  totalExpense: number
  totalIncome: number
  balance: number
  categoryStats: CategoryStats[]
  monthlyStats: MonthlyStats[]
  recentTrend: TrendData[]
}

export interface CategoryStats {
  categoryId: string
  categoryName: string
  amount: number
  percentage: number
  color: string
}

export interface MonthlyStats {
  month: string
  expense: number
  income: number
  balance: number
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
  page: number
  pageSize: number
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
  type?: 'expense' | 'income' | 'transfer'
  categoryId?: string
  accountId?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

// 表单类型
export interface LoginForm {
  username: string
  password: string
}

export interface RegisterForm {
  username: string
  email: string
  password: string
  confirmPassword: string
}

export interface BillFormType {
  type: 'expense' | 'income' | 'transfer'
  amount: number | string
  categoryId?: string
  accountId: string
  targetAccountId?: string
  description?: string
  date: string
}

export interface AccountFormType {
  name: string
  type: 'bank' | 'cash' | 'credit' | 'alipay' | 'wechat' | 'other'
  balance: number | string
  color: string
  description?: string
}

export interface CategoryForm {
  name: string
  type: 'expense' | 'income'  // 与Category接口保持一致
  icon: string
  color: string
  parentId?: string
}
