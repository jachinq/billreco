<template>
  <div class="relative">
    <!-- 主题切换按钮 -->
    <button
      class="w-full flex items-center justify-between p-3 rounded-lg bg-card-primary hover:bg-card-hover-bg transition-colors"
      @click="toggleDropdown">
      <div class="flex items-center space-x-3">
        <component :is="currentThemeIcon" class="w-8 h-8 mr-3" :class="[
          themeStore.currentTheme === themeStore.currentTheme ? 'fill-blue-500' :
            'fill-text-secondary'
        ]" />
        <div class="text-left">
          <div class="font-medium text-text-secondary">切换主题</div>
          <div class="text-sm text-text-muted">{{ currentThemeDisplay }}</div>
        </div>
      </div>
      <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
    </button>

    <!-- 下拉菜单 -->
    <BaseModal v-model="showDropdown" title="主题设置" size="lg">
      <div class="flex gap-2 flex-col sm:flex-row" @click.stop>
        <button v-for="theme in themes" :key="theme.value" @click="selectTheme(theme.value)"
          class="flex items-center w-full px-4 py-2 text-lg text-text-secondary hover:bg-info-hover/50 cursor-pointer transition-colors duration-150 rounded-4xl"
          :class="{
            'bg-info-bg text-info-text': themeStore.currentTheme === theme.value
          }">
          <component :is="iconMap[theme.icon as IconType]" class="w-8 h-8 mr-3" :class="{
            'fill-blue-500': themeStore.currentTheme === theme.value,
            'fill-text-secondary': themeStore.currentTheme !== theme.value
          }" />
          <span class="flex-1 text-left">{{ theme.label }}</span>
        </button>
      </div>
    </BaseModal>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useThemeStore, type Theme } from '@/stores/theme'
import { iconMap, type IconType } from '@/components/icon'
import BaseModal from './BaseModal.vue'

const emit = defineEmits<{
  close: []
}>()


const themeStore = useThemeStore()
const showDropdown = ref(false)

// 主题选项
const themes = [
  { value: 'light' as Theme, label: '明亮模式', icon: 'sun' },
  { value: 'dark' as Theme, label: '深色模式', icon: 'moon' },
  { value: 'system' as Theme, label: '跟随系统', icon: 'computer' }
]

// 当前主题显示名称
const currentThemeDisplay = computed(() => {
  return themeStore.getThemeDisplayName(themeStore.currentTheme)
})
const currentThemeIcon = computed(() => {
  return iconMap[themes.find(t => t.value === themeStore.currentTheme)?.icon as IconType]
})

// 切换下拉菜单
function toggleDropdown() {
  showDropdown.value = !showDropdown.value
}

// 选择主题
function selectTheme(theme: Theme) {
  themeStore.setTheme(theme)
  showDropdown.value = false;
  emit('close')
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