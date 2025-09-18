import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type Theme = 'light' | 'dark' | 'system'

export const useThemeStore = defineStore('theme', () => {
  // 状态
  const currentTheme = ref<Theme>('system')
  
  // 计算属性 - 实际应用的主题
  const resolvedTheme = computed<'light' | 'dark'>(() => {
    if (currentTheme.value !== 'system') {
      return currentTheme.value
    }
    
    // 系统模式下检测用户偏好
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    
    return 'light'
  })
  
  const isDark = computed(() => resolvedTheme.value === 'dark')
  
  const chart = computed(() => {
    const dark = isDark.value;
    return {
      background: dark ? '#1f2937' : '#ffffff',
      color: dark ? '#ffffff' : '#1f2937',
      grid: dark ? 'oklch(50% 0 256.848)' : 'oklch(40% 0 256.848)',
      border: dark ? 'oklch(68% 0 256.848)' : 'oklch(38% 0 256.848)',
      expense: dark ? '#d24e4e' : '#dc2626',
      income: dark ? '#34d399' : '#166534',
    }
  })

  // 初始化主题
  function initialize() {
    // 从 localStorage 读取保存的主题设置
    const savedTheme = localStorage.getItem('theme') as Theme
    if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
      currentTheme.value = savedTheme
    }
    
    // 应用初始主题
    applyTheme()
  }
  
  // 应用主题到 DOM
  function applyTheme() {
    if (typeof window === 'undefined') return
    
    const root = document.documentElement
    const theme = resolvedTheme.value
    
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    
    // 更新 meta 标签的主题颜色
    const metaThemeColor = document.querySelector('meta[name="theme-color"]')
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'dark' ? '#1f2937' : '#ffffff')
    }
  }
  
  // 设置主题
  function setTheme(theme: Theme) {
    currentTheme.value = theme
    localStorage.setItem('theme', theme)
    applyTheme()
  }
  
  // 切换主题（在 light 和 dark 之间切换）
  function toggleTheme() {
    if (currentTheme.value === 'system') {
      // 如果当前是系统模式，根据系统主题决定切换到哪个主题
      setTheme(resolvedTheme.value === 'dark' ? 'light' : 'dark')
    } else if (currentTheme.value === 'light') {
      setTheme('dark')
    } else {
      setTheme('light')
    }
  }
  
  // 获取主题显示名称
  function getThemeDisplayName(theme: Theme): string {
    const names = {
      light: '明亮模式',
      dark: '深色模式',
      system: '跟随系统'
    }
    return names[theme]
  }
  
  return {
    // 状态
    currentTheme,
    
    // 计算属性
    resolvedTheme,
    isDark,
    chart,
    
    // 方法
    initialize,
    setTheme,
    toggleTheme,
    getThemeDisplayName,
    applyTheme
  }
})