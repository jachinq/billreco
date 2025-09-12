<template>
  <div class="relative">
    <!-- 主题切换按钮 -->
    <button type="button" @click="toggleDropdown"
      class="inline-flex items-center p-2 rounded-full transition-colors duration-200 bg-secondary hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
      :title="currentThemeDisplay">
      <component :is="currentIcon" class="w-5 h-5 text-text-primary" />
    </button>

    <!-- 下拉菜单 -->
    <transition enter-active-class="transition ease-out duration-100" enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100" leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100" leave-to-class="transform opacity-0 scale-95">
      <div v-if="showDropdown"
        class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 dark:ring-gray-700 z-50"
        @click.stop>
        <div class="py-1">
          <button v-for="theme in themes" :key="theme.value" @click="selectTheme(theme.value)"
            class="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150"
            :class="{
              'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300': themeStore.currentTheme === theme.value
            }">
            <component :is="theme.icon" class="w-4 h-4 mr-3" :class="{
              'text-blue-500': themeStore.currentTheme === theme.value,
              'text-gray-400 dark:text-gray-500': themeStore.currentTheme !== theme.value
            }" />
            <span class="flex-1 text-left">{{ theme.label }}</span>
            <CheckIcon v-if="themeStore.currentTheme === theme.value" class="w-4 h-4 text-blue-500" />
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useThemeStore, type Theme } from '@/stores/theme'
import { iconMap, type IconType } from '@/components/icon'

// 图标组件


const themeStore = useThemeStore()
const showDropdown = ref(false)

// 主题选项
const themes = [
  { value: 'light' as Theme, label: '明亮模式', icon: 'sun' },
  { value: 'dark' as Theme, label: '深色模式', icon: 'moon' },
  { value: 'system' as Theme, label: '跟随系统', icon: 'computer' }
]

// 当前主题图标
const currentIcon = computed(() => {
  const icon = themes.find(t => t.value === themeStore.currentTheme)?.icon;
  return iconMap[icon as IconType] || iconMap.computer
})

// 当前主题显示名称
const currentThemeDisplay = computed(() => {
  return themeStore.getThemeDisplayName(themeStore.currentTheme)
})

// 切换下拉菜单
function toggleDropdown() {
  showDropdown.value = !showDropdown.value
}

// 选择主题
function selectTheme(theme: Theme) {
  themeStore.setTheme(theme)
  showDropdown.value = false
}

// 点击外部关闭下拉菜单
function handleClickOutside(event: MouseEvent) {
  const target = event.target as Element
  if (!target.closest('.relative')) {
    showDropdown.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>