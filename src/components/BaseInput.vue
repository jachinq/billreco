<template>
  <div class="relative">
    <label v-if="label" :for="inputId" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-200">
      {{ label }}
      <span v-if="required" class="text-error-text">*</span>
    </label>
    
    <div class="relative">
      <input
        :id="inputId"
        :type="type"
        :placeholder="placeholder"
        :value="modelValue"
        :disabled="disabled"
        :readonly="readonly"
        :class="inputClass"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
      />
      
      <!-- 前缀图标 -->
      <div v-if="prefixIcon" class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <component :is="prefixIcon" class="h-5 w-5 text-gray-400 dark:text-gray-500" />
      </div>
      
      <!-- 后缀图标 -->
      <div v-if="suffixIcon" class="absolute inset-y-0 right-0 pr-3 flex items-center">
        <component :is="suffixIcon" class="h-5 w-5 text-gray-400 dark:text-gray-500" />
      </div>
      
      <!-- 清除按钮 -->
      <button
        v-if="clearable && modelValue && !disabled"
        type="button"
        class="absolute inset-y-0 right-0 pr-3 flex items-center"
        @click="handleClear"
      >
        <svg class="h-5 w-5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-400 transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
    
    <!-- 错误提示 -->
    <p v-if="error" class="mt-1 text-sm text-error-text">{{ error }}</p>
    
    <!-- 帮助文本 -->
    <p v-if="help && !error" class="mt-1 text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">{{ help }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface Props {
  modelValue?: string | number
  type?: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'date' | 'datetime-local'
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  clearable?: boolean
  error?: string
  help?: string
  size?: 'sm' | 'md' | 'lg'
  prefixIcon?: any
  suffixIcon?: any
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  readonly: false,
  required: false,
  clearable: false,
  size: 'md'
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

const inputId = ref(`input-${Math.random().toString(36).substr(2, 9)}`)

const inputClass = computed(() => {
  const baseClass = 'block w-full border rounded-md shadow-sm focus:outline-none focus:ring-1 transition-colors duration-200 bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
  
  // 尺寸
  const sizeClass = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-3 py-2 text-base',
    lg: 'px-4 py-3 text-lg'
  }[props.size]
  
  // 状态颜色
  let stateClass = ''
  if (props.error) {
    stateClass = 'border-red-300 dark:border-red-600 focus:border-red-500 focus:ring-red-500'
  } else if (props.disabled) {
    stateClass = 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
  } else {
    stateClass = 'border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500'
  }
  
  // 图标间距
  const paddingClass = props.prefixIcon ? 'pl-10' : props.suffixIcon || props.clearable ? 'pr-10' : ''
  
  return `${baseClass} ${sizeClass} ${stateClass} ${paddingClass}`
})

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  const value = props.type === 'number' ? Number(target.value) : target.value
  emit('update:modelValue', value)
}

function handleBlur(event: FocusEvent) {
  emit('blur', event)
}

function handleFocus(event: FocusEvent) {
  emit('focus', event)
}

function handleClear() {
  emit('update:modelValue', '')
}
</script>
