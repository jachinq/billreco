import { apiClient } from '@/utils/request'
import type { User, LoginForm, RegisterForm } from '@/types'

// 登录
export function login(data: LoginForm): Promise<{ user: User; token: string }> {
  return apiClient.post('/auth/login', data)
}

// 注册
export function register(data: RegisterForm): Promise<{ user: User; token: string }> {
  return apiClient.post('/auth/register', data)
}

// 获取当前用户信息
export function getCurrentUser(): Promise<User> {
  return apiClient.get('/auth/me')
}

// 登出
export function logout(): Promise<void> {
  return apiClient.post('/auth/logout')
}

// 刷新token
export function refreshToken(): Promise<{ token: string }> {
  return apiClient.post('/auth/refresh')
}

// 验证token
export function verifyToken(token: string): Promise<void> {
  return apiClient.post('/auth/verify', { token })
}

// 修改密码
export function changePassword(data: { old_password: string; new_password: string }): Promise<void> {
  return apiClient.put('/auth/password', data)
}

// 重置密码
export function resetPassword(email: string): Promise<void> {
  return apiClient.post('/auth/reset-password', { email })
}
