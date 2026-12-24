import dayjs from 'dayjs'
import { ACCOUNT_TYPES } from './constants'

// 格式化金额
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
  }).format(amount)
}

// 格式化日期
export function formatDate(date: string | Date, format = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format)
}

// 判断是否为今天
export function isToday(date: string | Date): boolean {
  return dayjs().format('YYYY-MM-DD') === dayjs(date).format('YYYY-MM-DD')
}

// 获取今天的日期字符串
export function getToday(): string {
  return dayjs().format('YYYY-MM-DD')
}

// 获取今天的日期+时间字符串
export function getTodayDateTime(): string {
  return dayjs().format('YYYY-MM-DD HH:mm:ss')
}

// 获取本月第一天
export function getMonthStart(): string {
  return dayjs().startOf('month').format('YYYY-MM-DD')
}

// 获取本月最后一天
export function getMonthEnd(): string {
  return dayjs().endOf('month').format('YYYY-MM-DD')
}

// 获取本月最后一天
export function addDay(date: string | Date, days: number): string {
  return dayjs(date).add(days, 'day').format('YYYY-MM-DD')
}

// 获取相对时间
export function getRelativeTime(date: string | Date): string {
  const now = dayjs()
  const target = dayjs(date)
  const diffDays = now.diff(target, 'day')
  // console.log({
  //   diffDays,
  //   now: now.format('YYYY-MM-DD HH:mm:ss'),
  //   target: target.format('YYYY-MM-DD HH:mm:ss')
  // })

  if (diffDays === 0) {
    if (now.format("MM-DD") === target.format("MM-DD")) {
      return '今天·' + target.format('HH:mm')
    }
    return '昨天·' + target.format('MM-DD')
  }
  if (diffDays === 1) return '昨天·' + target.format('MM-DD')
  if (diffDays === 2) return '前天·' + target.format('MM-DD')
  if (diffDays < 7) return `${diffDays}天前·` + target.format('MM-DD')
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}周前·` + target.format('MM-DD')
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}月前·` + target.format('MM-DD')
  if (diffDays < 365 * 3) return `${Math.floor(diffDays / 365)}年前·` + target.format('YYYY-MM-DD')
  return '很久前·'  + target.format('YYYY-MM-DD') 
}

// 生成随机颜色
export function generateColor(): string {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

// 防抖函数
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// 节流函数
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), wait)
    }
  }
}

// 验证邮箱格式
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// 验证金额格式
export function isValidAmount(amount: string | number): boolean {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  return !isNaN(num)
}

// 验证金额为大于 0 的有限数值（账单金额、模板金额使用；账户余额允许负数，请用 isValidAmount）
export function isPositiveAmount(amount: string | number): boolean {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  return Number.isFinite(num) && num > 0
}

// 深度克隆0
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

// 获取账户类型中文名
export function getAccountTypeName(type: string): string {
  return ACCOUNT_TYPES.find(item => item.value === type)?.label || '未知'
}

// 获取账单类型中文名
export function getBillTypeName(type: string): string {
  const typeMap: Record<string, string> = {
    expense: '支出',
    income: '收入',
    transfer: '转账'
  }
  return typeMap[type] || '未知'
}
export function getBillTypeColor(type: string): string {
  const typeMap: Record<string, string> = {
    expense: 'text-error-text',
    income: 'text-success-text',
    transfer: 'text-info-text'
  }
  return typeMap[type] || 'text-text-primary'
}

// 计算百分比
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0
  return Math.round((value / total) * 100)
}

// 本地存储工具
export const storage = {
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch {
      return null
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      console.error('Failed to save to localStorage')
    }
  },

  remove(key: string): void {
    localStorage.removeItem(key)
  },

  clear(): void {
    localStorage.clear()
  }
}
