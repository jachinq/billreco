<template>
  <div class="relative">
    <label v-if="label" :for="sliderId" class="block text-sm font-medium text-text-muted mb-1 transition-colors duration-200">
      {{ label }}
      <span v-if="required" class="text-error-text">*</span>
    </label>
    
    <div class="relative">
      <!-- 滑动轨道 -->
      <div 
        ref="trackRef"
        :class="trackClass"
        @mousedown="handleMouseDown"
        @touchstart="handleTouchStart"
      >
        <!-- 轨道背景 -->
        <div :class="railClass"></div>
        
        <!-- 滑动填充条 -->
        <div 
          :class="fillClass"
          :style="{ width: `${fillPercentage}%` }"
        ></div>
        
        <!-- 滑块手柄 -->
        <div 
          :class="thumbClass"
          :style="{ left: `${fillPercentage}%` }"
        >
          <div v-if="showValue" class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 text-xs px-2 py-1 rounded">
            {{ formatValue(currentValue) }}
          </div>
        </div>
        
        <!-- 步进点 -->
        <div v-if="showSteps && step > 0" class="absolute inset-0">
          <div
            v-for="stepValue in stepMarks"
            :key="stepValue"
            class="absolute top-1/2 w-1 h-1 bg-gray-400 dark:bg-gray-500 rounded-full transform -translate-y-1/2 -translate-x-1/2"
            :style="{ left: `${((stepValue - min) / (max - min)) * 100}%` }"
          ></div>
        </div>
      </div>
      
      <!-- 范围标签 -->
      <div v-if="showRange" class="flex justify-between mt-1 text-xs text-text-muted">
        <span>{{ formatValue(min) }}</span>
        <span>{{ formatValue(max) }}</span>
      </div>
    </div>
    
    <!-- 错误提示 -->
    <p v-if="error" class="mt-1 text-sm text-error-text">{{ error }}</p>
    
    <!-- 帮助文本 -->
    <p v-if="help && !error" class="mt-1 text-sm text-text-muted transition-colors duration-200">{{ help }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'

interface Props {
  modelValue?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  label?: string
  required?: boolean
  error?: string
  help?: string
  size?: 'sm' | 'md' | 'lg'
  color?: 'primary' | 'success' | 'warning' | 'danger'
  showValue?: boolean
  showRange?: boolean
  showSteps?: boolean
  formatter?: (value: number) => string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  min: 0,
  max: 100,
  step: 1,
  disabled: false,
  required: false,
  size: 'md',
  color: 'primary',
  showValue: false,
  showRange: false,
  showSteps: false
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [value: number]
}>()

const sliderId = ref(`slider-${Math.random().toString(36).substr(2, 9)}`)
const trackRef = ref<HTMLElement>()
const isDragging = ref(false)
const currentValue = ref(props.modelValue)

// 监听外部值变化
watch(() => props.modelValue, (newValue) => {
  currentValue.value = newValue
})

// 计算填充百分比
const fillPercentage = computed(() => {
  return ((currentValue.value - props.min) / (props.max - props.min)) * 100
})

// 计算步进标记
const stepMarks = computed(() => {
  if (!props.showSteps || props.step <= 0) return []
  const marks = []
  for (let i = props.min; i <= props.max; i += props.step) {
    marks.push(i)
  }
  return marks
})

// 轨道样式
const trackClass = computed(() => {
  const baseClass = 'relative cursor-pointer select-none'
  const sizeClass = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  }[props.size]
  const disabledClass = props.disabled ? 'cursor-not-allowed opacity-50' : ''
  
  return `${baseClass} ${sizeClass} ${disabledClass}`
})

// 轨道背景样式
const railClass = computed(() => {
  return 'absolute inset-0 bg-gray-200 dark:bg-gray-700 rounded-full'
})

// 填充条样式
const fillClass = computed(() => {
  const baseClass = 'absolute inset-y-0 left-0 rounded-full transition-all duration-200'
  const colorClass = {
    primary: 'bg-blue-500 dark:bg-blue-400',
    success: 'bg-green-500 dark:bg-green-400',
    warning: 'bg-yellow-500 dark:bg-yellow-400',
    danger: 'bg-red-500 dark:bg-red-400'
  }[props.color]
  
  return `${baseClass} ${colorClass}`
})

// 滑块手柄样式
const thumbClass = computed(() => {
  const baseClass = 'absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 border-2 rounded-full shadow-sm transition-all duration-200 hover:scale-110'
  const sizeClass = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  }[props.size]
  const colorClass = {
    primary: 'border-blue-500 dark:border-blue-400 hover:border-blue-600 dark:hover:border-blue-300',
    success: 'border-green-500 dark:border-green-400 hover:border-green-600 dark:hover:border-green-300',
    warning: 'border-yellow-500 dark:border-yellow-400 hover:border-yellow-600 dark:hover:border-yellow-300',
    danger: 'border-red-500 dark:border-red-400 hover:border-red-600 dark:hover:border-red-300'
  }[props.color]
  const focusClass = isDragging.value ? 'scale-110' : ''
  
  return `${baseClass} ${sizeClass} ${colorClass} ${focusClass}`
})

// 格式化值显示
function formatValue(value: number): string {
  if (props.formatter) {
    return props.formatter(value)
  }
  return value.toString()
}

// 计算值基于位置
function calculateValue(clientX: number): number {
  if (!trackRef.value) return currentValue.value
  
  const rect = trackRef.value.getBoundingClientRect()
  const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  let value = props.min + percentage * (props.max - props.min)
  
  // 应用步进
  if (props.step > 0) {
    value = Math.round(value / props.step) * props.step
  }
  
  return Math.max(props.min, Math.min(props.max, value))
}

// 更新值
function updateValue(value: number) {
  if (props.disabled) return
  
  currentValue.value = value
  emit('update:modelValue', value)
  emit('change', value)
}

// 鼠标事件处理
function handleMouseDown(event: MouseEvent) {
  if (props.disabled) return
  
  isDragging.value = true
  const value = calculateValue(event.clientX)
  updateValue(value)
  
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

function handleMouseMove(event: MouseEvent) {
  if (!isDragging.value) return
  
  const value = calculateValue(event.clientX)
  updateValue(value)
}

function handleMouseUp() {
  isDragging.value = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// 触摸事件处理
function handleTouchStart(event: TouchEvent) {
  if (props.disabled) return
  
  isDragging.value = true
  const touch = event.touches[0]
  const value = calculateValue(touch.clientX)
  updateValue(value)
  
  document.addEventListener('touchmove', handleTouchMove)
  document.addEventListener('touchend', handleTouchEnd)
}

function handleTouchMove(event: TouchEvent) {
  if (!isDragging.value) return
  
  const touch = event.touches[0]
  const value = calculateValue(touch.clientX)
  updateValue(value)
}

function handleTouchEnd() {
  isDragging.value = false
  document.removeEventListener('touchmove', handleTouchMove)
  document.removeEventListener('touchend', handleTouchEnd)
}

// 键盘支持
function handleKeyDown(event: KeyboardEvent) {
  if (props.disabled) return
  
  let newValue = currentValue.value
  const stepSize = props.step || 1
  
  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowDown':
      newValue = Math.max(props.min, currentValue.value - stepSize)
      break
    case 'ArrowRight':
    case 'ArrowUp':
      newValue = Math.min(props.max, currentValue.value + stepSize)
      break
    case 'Home':
      newValue = props.min
      break
    case 'End':
      newValue = props.max
      break
    default:
      return
  }
  
  event.preventDefault()
  updateValue(newValue)
}

onMounted(() => {
  if (trackRef.value) {
    trackRef.value.addEventListener('keydown', handleKeyDown)
    trackRef.value.setAttribute('tabindex', props.disabled ? '-1' : '0')
    trackRef.value.setAttribute('role', 'slider')
    trackRef.value.setAttribute('aria-valuemin', props.min.toString())
    trackRef.value.setAttribute('aria-valuemax', props.max.toString())
    trackRef.value.setAttribute('aria-valuenow', currentValue.value.toString())
  }
})

onUnmounted(() => {
  if (trackRef.value) {
    trackRef.value.removeEventListener('keydown', handleKeyDown)
  }
  // 清理事件监听器
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  document.removeEventListener('touchmove', handleTouchMove)
  document.removeEventListener('touchend', handleTouchEnd)
})

// 更新 aria 属性
watch(currentValue, (newValue) => {
  if (trackRef.value) {
    trackRef.value.setAttribute('aria-valuenow', newValue.toString())
  }
})
</script>