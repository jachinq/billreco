<template>
  <div class="relative">
    <label v-if="label" :for="selectId" class="block text-sm font-medium text-text-muted mb-1">
      {{ label }}
      <span v-if="required" class="text-error-text">*</span>
    </label>
    
    <div class="relative">
      <select
        :id="selectId"
        :value="currentValue"
        :disabled="disabled"
        :class="selectClass"
        @change="handleChange"
      >
        <option v-if="placeholder" value="" disabled class="bg-primary text-text-secondary">{{ placeholder }}</option>
        <option
          v-for="option in options"
          :key="option.value"
          :value="option.value"
          :disabled="option.disabled"
          :selected="option.value === currentValue"
          class="bg-primary text-text-secondary"
        >
          {{ option.label }}
        </option>
      </select>
      
      <!-- 下拉箭头 -->
      <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
        <svg class="h-5 w-5 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
    
    <!-- 错误提示 -->
    <p v-if="error" class="mt-1 text-sm text-error-text">{{ error }}</p>
    
    <!-- 帮助文本 -->
    <p v-if="help && !error" class="mt-1 text-sm text-text-muted">{{ help }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface Option {
  value: string | number
  label: string
  disabled?: boolean
}

interface Props {
  modelValue?: string | number
  defaultValue?: string | number
  options: Option[]
  label?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: string
  help?: string
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  required: false,
  size: 'md'
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  change: [value: string | number]
}>()

const selectId = ref(`select-${Math.random().toString(36).substr(2, 9)}`)

// 计算当前值：优先使用 modelValue，如果为空则使用 defaultValue
const currentValue = computed(() => {
  return props.modelValue !== undefined && props.modelValue !== '' ? props.modelValue : props.defaultValue
})

const selectClass = computed(() => {
  const baseClass = 'block w-full pr-10 border rounded-md shadow-sm focus:outline-none focus:ring-1 transition-colors appearance-none'
  
  // 尺寸
  const sizeClass = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-3 py-2 text-base',
    lg: 'px-4 py-3 text-lg'
  }[props.size]
  
  // 状态颜色
  let stateClass = ''
  if (props.error) {
    stateClass = 'border-red-300 focus:border-red-500 focus:ring-red-500'
  } else if (props.disabled) {
    stateClass = 'border-gray-300 bg-gray-50 text-gray-500 cursor-not-allowed'
  } else {
    stateClass = 'border-muted focus:border-blue-500 focus:ring-blue-500'
  }
  
  return `${baseClass} ${sizeClass} ${stateClass}`
})

function handleChange(event: Event) {
  const target = event.target as HTMLSelectElement
  const value = target.value
  emit('update:modelValue', value)
  emit('change', value)
}
</script>
