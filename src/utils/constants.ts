// 应用常量配置

export const APP_CONFIG = {
  name: '记账助手',
  version: '1.0.0',
  description: '一个现代化的个人记账应用'
}

// API 配置
export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000
}

// 分页配置
export const PAGINATION_CONFIG = {
  defaultPageSize: 20,
  pageSizeOptions: [10, 20, 50, 100]
}

// 文件上传配置
export const UPLOAD_CONFIG = {
  maxSize: 5 * 1024 * 1024, // 5MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/gif'],
  maxFiles: 10
}

// 本地存储键名
export const STORAGE_KEYS = {
  token: 'auth_token',
  user: 'user_info',
  theme: 'app_theme',
  language: 'app_language'
}

// 默认分类配置
export const DEFAULT_CATEGORIES = {
  expense: [
    { name: '餐饮', icon: '🍽️', color: '#FF6B6B' },
    { name: '交通', icon: '🚗', color: '#4ECDC4' },
    { name: '购物', icon: '🛒', color: '#45B7D1' },
    { name: '娱乐', icon: '🎮', color: '#96CEB4' },
    { name: '医疗', icon: '💊', color: '#FFEAA7' },
    { name: '教育', icon: '📚', color: '#DDA0DD' },
    { name: '住房', icon: '🏠', color: '#98D8C8' },
    { name: '其他', icon: '📝', color: '#F7DC6F' }
  ],
  income: [
    { name: '工资', icon: '💰', color: '#2ECC71' },
    { name: '奖金', icon: '🎁', color: '#3498DB' },
    { name: '投资', icon: '📈', color: '#9B59B6' },
    { name: '兼职', icon: '💼', color: '#E67E22' },
    { name: '其他', icon: '💵', color: '#1ABC9C' }
  ]
}

// 账单类型
export const BILL_TYPES = [
  { value: 'expense', label: '支出', icon: '💰' },
  { value: 'income', label: '收入', icon: '💵' },
  { value: 'transfer', label: '转账', icon: '🔄' }
]

// 账户类型配置
export const ACCOUNT_TYPES = [
  { value: 'credit', label: '银行卡' },
  { value: 'alipay', label: '支付宝' },
  { value: 'weixin', label: '微信' },
  { value: 'topUp', label: '充值卡' },
  { value: 'invest', label: '理财' },
  { value: 'cash', label: '现金' },
  { value: 'other', label: '其他' }
]

// 图表颜色配置
export const CHART_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F8C471', '#82E0AA', '#AED6F1', '#F1C40F', '#E74C3C'
]

// 日期格式配置
export const DATE_FORMATS = {
  display: 'YYYY年MM月DD日',
  input: 'YYYY-MM-DD',
  time: 'HH:mm:ss',
  datetime: 'YYYY-MM-DD HH:mm:ss',
  month: 'YYYY年MM月',
  year: 'YYYY年'
}

// 错误消息配置
export const ERROR_MESSAGES = {
  network: '网络连接失败，请检查网络设置',
  unauthorized: '登录已过期，请重新登录',
  forbidden: '没有权限访问该资源',
  notFound: '请求的资源不存在',
  serverError: '服务器内部错误，请稍后重试',
  timeout: '请求超时，请稍后重试',
  unknown: '未知错误，请联系管理员'
}

// 成功消息配置
export const SUCCESS_MESSAGES = {
  login: '登录成功',
  logout: '已安全退出',
  register: '注册成功',
  create: '创建成功',
  update: '更新成功',
  delete: '删除成功',
  save: '保存成功',
  upload: '上传成功',
  export: '导出成功'
}

// 正则表达式配置
export const REGEX_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^1[3-9]\d{9}$/,
  username: /^[a-zA-Z0-9_]{3,20}$/,
  password: /^.{6,}$/,
  amount: /^\d+(\.\d{1,2})?$/
}
