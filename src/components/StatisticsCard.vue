<template>
  <div class="card p-6">
    <!-- 标题和图标 -->
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center space-x-3">
        <div 
          :class="[
            'w-12 h-12 rounded-lg flex items-center justify-center',
            iconBgClass
          ]"
        >
          <component :is="icon" :class="['w-6 h-6', iconColorClass]" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-text-primary">{{ title }}</h3>
          <p v-if="subtitle" class="text-sm text-text-muted">{{ subtitle }}</p>
        </div>
      </div>
      
      <!-- 趋势指示器 -->
      <div v-if="trend !== undefined" class="flex items-center space-x-1">
        <component 
          :is="trendIcon" 
          :class="['w-4 h-4', trendColorClass]" 
        />
        <span :class="['text-sm font-medium', trendColorClass]">
          {{ Math.abs(trend) }}%
        </span>
      </div>
    </div>

    <!-- 主要数值 -->
    <div class="mb-4">
      <div :class="['text-3xl font-bold', valueColorClass]">
        {{ props.type === 'neutral' ? value : formatAmount(value) }}
      </div>
      <p v-if="description" class="text-sm text-text-muted mt-1">
        {{ description }}
      </p>
    </div>

    <!-- 额外内容 -->
    <div v-if="$slots.default" class="mt-4 pt-4 border-t border-border-secondary">
      <slot></slot>
    </div>

    <!-- 操作按钮 -->
    <div v-if="$slots.actions" class="mt-4 flex justify-end">
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatAmount } from '@/utils'

interface Props {
  title: string
  subtitle?: string
  value: number
  description?: string
  type?: 'expense' | 'income' | 'balance' | 'neutral' // neutral：无类型
  trend?: number // 趋势百分比，正数表示上升，负数表示下降
  icon?: any
}

const props = withDefaults(defineProps<Props>(), {
  type: 'neutral'
})

const valueColorClass = computed(() => {
  switch (props.type) {
    case 'expense':
      return 'text-error-text'
    case 'income':
      return 'text-green-600'
    case 'balance':
      return props.value >= 0 ? 'text-green-600' : 'text-error-text'
    default:
      return 'text-info-text'
  }
})

const iconBgClass = computed(() => {
  switch (props.type) {
    case 'expense':
      return 'bg-red-100'
    case 'income':
      return 'bg-green-100'
    case 'balance':
      return 'bg-blue-100'
    default:
      return 'bg-gray-100'
  }
})

const iconColorClass = computed(() => {
  switch (props.type) {
    case 'expense':
      return 'text-error-text'
    case 'income':
      return 'text-green-600'
    case 'balance':
      return 'text-blue-600'
    default:
      return 'text-gray-600'
  }
})

const trendIcon = computed(() => {
  if (props.trend === undefined) return null
  
  // 这里使用内联SVG，实际项目中可以使用图标库
  if (props.trend > 0) {
    return 'svg' // 上升箭头
  } else if (props.trend < 0) {
    return 'svg' // 下降箭头
  } else {
    return 'svg' // 持平
  }
})

const trendColorClass = computed(() => {
  if (props.trend === undefined) return ''
  
  if (props.trend > 0) {
    return props.type === 'expense' ? 'text-error-text' : 'text-green-500'
  } else if (props.trend < 0) {
    return props.type === 'expense' ? 'text-green-500' : 'text-error-text'
  } else {
    return 'text-gray-500'
  }
})
</script>
