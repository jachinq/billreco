import { ref, createApp, nextTick } from 'vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

interface ConfirmOptions {
  title?: string
  message?: string
  type?: 'info' | 'warning' | 'danger' | 'success'
  confirmText?: string
  cancelText?: string
  showCancel?: boolean
  showIcon?: boolean
}

/**
 * 显示确认对话框
 * @param options 配置选项
 * @returns Promise<boolean> 用户点击确认返回 true，取消或关闭返回 false
 */
export function useConfirm() {
  return function confirm(options: string | ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      // 如果传入的是字符串，转换为配置对象
      const config: ConfirmOptions = typeof options === 'string' 
        ? { message: options }
        : options

      // 创建容器元素
      const container = document.createElement('div')
      document.body.appendChild(container)

      // 创建组件实例
      const visible = ref(true)
      
      const app = createApp(ConfirmDialog, {
        modelValue: visible.value,
        'onUpdate:modelValue': (value: boolean) => {
          visible.value = value
          if (!value) {
            cleanup()
          }
        },
        onConfirm: () => {
          resolve(true)
        },
        onCancel: () => {
          resolve(false)
        },
        ...config
      })

      // 清理函数
      function cleanup() {
        nextTick(() => {
          app.unmount()
          document.body.removeChild(container)
        })
      }

      // 挂载组件
      app.mount(container)
    })
  }
}

// 默认导出一个实例
export const $confirm = useConfirm()