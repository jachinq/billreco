import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import type { ApiResponse } from '@/types'
import { storage } from '.';

const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: formatUrl(baseUrl),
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

    // console.log(`请求地址：${response.config.url}`, { code, message, data })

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
      // 优先使用服务端返回的具体错误信息
      const serverMessage: string | undefined = error.response.data?.message
      switch (status) {
        case 400:
          message = serverMessage || '请求参数错误'
          break
        case 401:
          if (error.config?.url?.includes('/auth/login')) {
            // 登录失败（用户名或密码错误），不是登录过期，留在登录页展示错误
            message = serverMessage || '用户名或密码错误'
          } else {
            message = '未授权，请重新登录'
            localStorage.removeItem('token')
            window.location.href = '/login'
          }
          break
        case 403:
          message = serverMessage || '没有权限访问'
          break
        case 404:
          message = serverMessage || '请求的资源不存在'
          break
        case 409:
          message = serverMessage || '数据冲突'
          break
        case 500:
          message = serverMessage || '服务器内部错误'
          break
        default:
          message = serverMessage || `请求失败: ${status}`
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

  async ping(url: string) {
    const start = Date.now();
    try {
      const timeout = 500; // 超时时间，内网不应该超过 1s 都未响应的
      const request: AxiosInstance = axios.create({ timeout }) 

      // 尝试访问一个轻量级接口或资源
      await request.head(`${url}/ping`);
      const duration = Date.now() - start;

      // console.log(`访问内网地址 ${internalUrl} 耗时 ${duration}ms`);
      // 如果响应时间短于阈值（如 1000ms），则认为在内网
      return {
        duration,
        isInner: duration < timeout,
        error: ''
      };
    } catch (e) {
      console.error(e);
      const duration = Date.now() - start;
      return {
        duration,
        isInner: false,
        error: String(e)
      };
    }
  }
}
export const apiClient = new ApiClient()


interface NetworkConfig {
  internalUrl: string;
  externalUrl: string;
}
export function getNetworkConfig(): NetworkConfig {
  return storage.get('networkConfig') || {
    internalUrl: 'http://localhost:3000',
    externalUrl: 'https://billreco.176866.xyz'
  };
}
export function setNetworkConfig(internalUrl: string, externalUrl: string) {
  storage.set('networkConfig', { internalUrl, externalUrl });
}
async function getServiceUrl() {
  const config: NetworkConfig = getNetworkConfig();
  if (!config) throw new Error('未配置网络地址');

  const { isInner } = await apiClient.ping(formatUrl(config.internalUrl));
  return formatUrl(isInner ? config.internalUrl : config.externalUrl);
}

export async function checkNetwork() {
  const url = await getServiceUrl();
  request.defaults.baseURL = url;
}

export function formatUrl(url: string) {
  if (url.endsWith("/")) {
    return url + "api"
  } else {
    return url + "/api"
  }
}
export default request;