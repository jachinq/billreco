<template>
  <div class="space-y-2">
    <!-- 标签 -->
    <label v-if="label" class="block text-sm font-medium text-text-muted">
      {{ label }}
      <span v-if="required" class="text-error-text">*</span>
    </label>

    <!-- Radio 选项 -->
    <div :class="layoutClass">
      <label
        v-for="option in options"
        :key="option.value"
        :class="[
          'relative flex items-center cursor-pointer',
          optionClass,
          option.disabled ? 'opacity-50 cursor-not-allowed' : ''
        ]"
        :style="option.style"
      >
        <!-- Radio 输入 -->
        <input
          :name="name"
          type="radio"
          :value="option.value"
          :checked="modelValue === option.value"
          :disabled="disabled || option.disabled"
          :class="radioClass"
          @change="handleChange(option.value)"
        />
        
        <!-- 选项内容 -->
        <div class="ml-3 flex-1">
          <!-- 选项标题 -->
          <div :class="labelClass">
            {{ option.label }}
          </div>
          
          <!-- 选项描述 -->
          <div v-if="option.description" class="text-sm text-text-muted">
            {{ option.description }}
          </div>
        </div>
        
        <!-- 选项图标 -->
        <div v-if="option.icon" class="ml-2">
          <component :is="option.icon" class="w-5 h-5 text-text-muted" />
        </div>
      </label>
    </div>

    <!-- 错误提示 -->
    <p v-if="error" class="text-sm text-error-text">{{ error }}</p>
    
    <!-- 帮助文本 -->
    <p v-if="help && !error" class="text-sm text-text-muted">{{ help }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Option {
  value: string | number
  label: string
  description?: string
  disabled?: boolean
  icon?: any
  style?: string
}

interface Props {
  modelValue?: string | number
  options: Option[]
  name?: string
  label?: string
  layout?: 'vertical' | 'horizontal' | 'grid'
  gridCols?: number
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'card' | 'button'
  disabled?: boolean
  required?: boolean
  error?: string
  help?: string
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'vertical',
  gridCols: 2,
  size: 'md',
  variant: 'default',
  disabled: false,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  change: [value: string | number]
}>()

// 生成唯一的 name 属性
const name = computed(() => {
  return props.name || `radio-group-${Math.random().toString(36).substr(2, 9)}`
})

// 布局样式
const layoutClass = computed(() => {
  switch (props.layout) {
    case 'horizontal':
      return 'flex flex-wrap gap-4'
    case 'grid':
      return `grid grid-cols-${props.gridCols} gap-3`
    default:
      return 'space-y-3'
  }
})

// 选项容器样式
const optionClass = computed(() => {
  const baseClass = 'group'
  
  const p = {
    sm: 'px-2 py-2',
    md: 'px-3 py-3',
    lg: 'px-4 py-4'
  }
  const pClass = p[props.size]

  if (props.variant === 'card') {
    return `${baseClass} ${pClass} border border-card-border rounded-lg hover:bg-card-hover-bg transition-colors`
  } else if (props.variant === 'button') {
    return `${baseClass} ${pClass} border border-border-primary rounded-md text-center hover:bg-card-hover-bg transition-colors`
  }
  
  return baseClass
})

// Radio 输入样式
const radioClass = computed(() => {
  const baseClass = 'focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
  
  const sizeClass = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  }[props.size]
  
  const colorClass = props.disabled 
    ? 'text-gray-400 cursor-not-allowed'
    : 'text-blue-600 cursor-pointer'
  

  return `${baseClass} ${sizeClass} ${colorClass} `
})

// 标签文字样式
const labelClass = computed(() => {
  const baseClass = 'font-medium'
  
  const sizeClass = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  }[props.size]
  
  const colorClass = props.disabled ? 'text-text-muted' : 'text-text-primary'
  
  return `${baseClass} ${sizeClass} ${colorClass}`
})

// 处理选择变化
function handleChange(value: string | number) {
  if (props.disabled) return
  // console.log('change', value)
  emit('update:modelValue', value)
  emit('change', value)
}
</script>