import { createPinia } from 'pinia'

const pinia = createPinia()

export default pinia

// 导出所有 store
export { useAuthStore } from './auth'
export { useAccountStore } from './account'
export { useCategoryStore } from './category'
export { useBillStore } from './bill'
export { useStatisticsStore } from './statistics'
export { useThemeStore } from './theme'
export { useTemplateStore } from './template'
