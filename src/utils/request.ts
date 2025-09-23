import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import type { ApiResponse } from '@/types'
import { getServiceUrl } from './server'

const serverUrl = await getServiceUrl();
// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || serverUrl || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 添加token到请求头（排除登录和注册接口）
    const excludeUrls = ['/auth/login', '/auth/register', '/auth/reset-password']
    const isExcluded = excludeUrls.some(url => config.url?.includes(url))
    
    if (!isExcluded) {
      let token = localStorage.getItem('token')
      if (token) {
        if (token.startsWith('"')) token = token.slice(1, -1)
        if (token.endsWith('"')) token = token.slice(0, -1)
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { code, message, data } = response.data
    
    if (code === 200 || code == 0) {
      return data
    } else if (code === 401) {
      // 未授权，清除token并跳转到登录页
      // localStorage.removeItem('token')
      window.location.href = '/login'
      return Promise.reject(new Error(message))
    } else {
      // 其他错误
      return Promise.reject(new Error(message))
    }
  },
  (error) => {
    let message = '网络错误'
    
    if (error.response) {
      const { status } = error.response
      switch (status) {
        case 400:
          message = '请求参数错误'
          break
        case 401:
          message = '未授权，请重新登录'
          localStorage.removeItem('token')
          window.location.href = '/login'
          break
        case 403:
          message = '没有权限访问'
          break
        case 404:
          message = '请求的资源不存在'
          break
        case 500:
          message = '服务器内部错误'
          if (error.response.data) {
            message = error.response.data.message
          }
          break
        default:
          message = `请求失败: ${status}`
      }
    } else if (error.request) {
      message = '网络连接失败'
    }
    
    return Promise.reject(new Error(message))
  }
)

// 封装请求方法
class ApiClient {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return request.get(url, config)
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return request.post(url, data, config)
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return request.put(url, data, config)
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return request.delete(url, config)
  }

  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return request.patch(url, data, config)
  }
}

export const apiClient = new ApiClient()
export default {serverUrl};