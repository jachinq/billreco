<template>
  <div class="relative">
    <!-- 标签 -->
    <label v-if="label" :for="inputId" class="block text-sm font-medium text-gray-700 mb-1">
      {{ label }}
      <span v-if="required" class="text-red-500">*</span>
    </label>

    <!-- 输入框 -->
    <div class="relative">
      <input
        ref="inputRef"
        :id="inputId"
        type="text"
        :value="displayValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :class="inputClass"
        @click="handleInputClick"
        @focus="handleInputFocus"
        @blur="handleInputBlur"
        @keydown="handleKeydown"
      />
      
      <!-- 图标 -->
      <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
        <svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      
      <!-- 清除按钮 -->
      <button
        v-if="clearable && modelValue && !disabled"
        type="button"
        class="absolute inset-y-0 right-8 pr-1 flex items-center hover:text-gray-600"
        @click.stop="handleClear"
      >
        <svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- 日期选择器弹出层 -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-1"
    >
      <div
        v-if="showPicker"
        ref="pickerRef"
        class="absolute z-50 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 p-4"
        :class="pickerClass"
        @click.stop
      >
        <!-- 年月选择器 -->
        <div class="flex items-center justify-between mb-4">
          <button
            type="button"
            class="p-1 hover:bg-gray-100 rounded"
            @click="changeMonth(-1)"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div class="flex items-center space-x-2">
            <select
              v-model="currentYear"
              class="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
              @change="updateCalendar"
            >
              <option v-for="year in yearOptions" :key="year" :value="year">
                {{ year }}年
              </option>
            </select>
            
            <select
              v-model="currentMonth"
              class="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
              @change="updateCalendar"
            >
              <option v-for="(month, index) in monthNames" :key="index" :value="index">
                {{ month }}
              </option>
            </select>
          </div>
          
          <button
            type="button"
            class="p-1 hover:bg-gray-100 rounded"
            @click="changeMonth(1)"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <!-- 星期标题 -->
        <div class="grid grid-cols-7 gap-1 mb-2">
          <div
            v-for="day in weekDays"
            :key="day"
            class="text-center text-xs font-medium text-gray-500 py-2"
          >
            {{ day }}
          </div>
        </div>

        <!-- 日期网格 -->
        <div class="grid grid-cols-7 gap-1 mb-4">
          <button
            v-for="date in calendarDates"
            :key="`${date.year}-${date.month}-${date.date}`"
            type="button"
            :class="getDateClass(date)"
            @click="selectDate(date)"
          >
            {{ date.date }}
          </button>
        </div>

        <!-- 时间选择器 -->
        <div v-if="enableTime" class="border-t border-gray-200 pt-4 mt-4">
          <div class="flex items-center justify-center space-x-2">
            <div class="flex items-center">
              <label class="text-sm text-gray-600 mr-2">时间:</label>
              <select
                v-model="selectedHour"
                class="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
              >
                <option v-for="hour in 24" :key="hour - 1" :value="hour - 1">
                  {{ String(hour - 1).padStart(2, '0') }}
                </option>
              </select>
              <span class="mx-1">:</span>
              <select
                v-model="selectedMinute"
                class="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
              >
                <option v-for="minute in 60" :key="minute - 1" :value="minute - 1">
                  {{ String(minute - 1).padStart(2, '0') }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
          <button
            type="button"
            class="text-sm text-blue-600 hover:text-blue-800"
            @click="selectToday"
          >
            今天
          </button>
          
          <div class="flex space-x-2">
            <button
              type="button"
              class="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              @click="closePicker"
            >
              取消
            </button>
            <button
              type="button"
              class="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
              @click="confirmSelection"
            >
              确定
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 错误提示 -->
    <p v-if="error" class="mt-1 text-sm text-red-600">{{ error }}</p>

    <!-- 帮助文本 -->
    <p v-if="help && !error" class="mt-1 text-sm text-gray-500">{{ help }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'

interface DateInfo {
  year: number
  month: number
  date: number
  isCurrentMonth: boolean
  isSelected: boolean
  isToday: boolean
  isDisabled: boolean
}

interface Props {
  modelValue?: string | Date
  format?: string
  placeholder?: string
  label?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  clearable?: boolean
  enableTime?: boolean
  error?: string
  help?: string
  size?: 'sm' | 'md' | 'lg'
  minDate?: string | Date
  maxDate?: string | Date
}

const props = withDefaults(defineProps<Props>(), {
  format: 'YYYY-MM-DD',
  placeholder: '请选择日期',
  disabled: false,
  readonly: false,
  required: false,
  clearable: true,
  enableTime: false,
  size: 'md'
})

const emit = defineEmits<{
  'update:modelValue': [value: string | Date | null]
  change: [value: string | Date | null]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const inputId = ref(`datepicker-${Math.random().toString(36).substr(2, 9)}`)
const inputRef = ref<HTMLElement>()
const pickerRef = ref<HTMLElement>()
const showPicker = ref(false)
const focusedInput = ref(false)
const isOpening = ref(false)

// 当前显示的年月
const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth())

// 选中的日期时间
const selectedDate = ref<Date | null>(null)
const selectedHour = ref(0)
const selectedMinute = ref(0)

// 常量
const weekDays = ['日', '一', '二', '三', '四', '五', '六']
const monthNames = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月'
]

// 计算属性
const inputClass = computed(() => {
  const baseClass = 'block w-full pr-10 border rounded-md shadow-sm focus:outline-none focus:ring-1 transition-colors'
  
  const sizeClass = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-3 py-2 text-base',
    lg: 'px-4 py-3 text-lg'
  }[props.size]
  
  let stateClass = ''
  if (props.error) {
    stateClass = 'border-red-300 focus:border-red-500 focus:ring-red-500'
  } else if (props.disabled) {
    stateClass = 'border-gray-300 bg-gray-50 text-gray-500 cursor-not-allowed'
  } else {
    stateClass = 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
  }
  
  return `${baseClass} ${sizeClass} ${stateClass}`
})

const pickerClass = computed(() => {
  return 'w-80'
})

const displayValue = computed(() => {
  if (!selectedDate.value) return ''
  
  if (props.enableTime) {
    return formatDateTime(selectedDate.value, selectedHour.value, selectedMinute.value)
  } else {
    return formatDate(selectedDate.value)
  }
})

const yearOptions = computed(() => {
  const currentYear = new Date().getFullYear()
  const years = []
  for (let i = currentYear - 50; i <= currentYear + 10; i++) {
    years.push(i)
  }
  return years
})

const calendarDates = computed(() => {
  const dates: DateInfo[] = []
  const firstDay = new Date(currentYear.value, currentMonth.value, 1)
  const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0)
  const startOfWeek = firstDay.getDay()
  const today = new Date()
  
  // 上个月的日期
  const prevMonth = new Date(currentYear.value, currentMonth.value, 0)
  for (let i = startOfWeek - 1; i >= 0; i--) {
    const date = prevMonth.getDate() - i
    dates.push({
      year: prevMonth.getFullYear(),
      month: prevMonth.getMonth(),
      date,
      isCurrentMonth: false,
      isSelected: isDateSelected(new Date(prevMonth.getFullYear(), prevMonth.getMonth(), date)),
      isToday: isDateToday(new Date(prevMonth.getFullYear(), prevMonth.getMonth(), date), today),
      isDisabled: isDateDisabled(new Date(prevMonth.getFullYear(), prevMonth.getMonth(), date))
    })
  }
  
  // 当前月的日期
  for (let date = 1; date <= lastDay.getDate(); date++) {
    const currentDate = new Date(currentYear.value, currentMonth.value, date)
    dates.push({
      year: currentYear.value,
      month: currentMonth.value,
      date,
      isCurrentMonth: true,
      isSelected: isDateSelected(currentDate),
      isToday: isDateToday(currentDate, today),
      isDisabled: isDateDisabled(currentDate)
    })
  }
  
  // 下个月的日期
  const remainingCells = 42 - dates.length
  const nextMonth = new Date(currentYear.value, currentMonth.value + 1, 1)
  for (let date = 1; date <= remainingCells; date++) {
    const currentDate = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), date)
    dates.push({
      year: nextMonth.getFullYear(),
      month: nextMonth.getMonth(),
      date,
      isCurrentMonth: false,
      isSelected: isDateSelected(currentDate),
      isToday: isDateToday(currentDate, today),
      isDisabled: isDateDisabled(currentDate)
    })
  }
  
  return dates
})

// 方法
function isDateSelected(date: Date): boolean {
  if (!selectedDate.value) return false
  return (
    date.getFullYear() === selectedDate.value.getFullYear() &&
    date.getMonth() === selectedDate.value.getMonth() &&
    date.getDate() === selectedDate.value.getDate()
  )
}

function isDateToday(date: Date, today: Date): boolean {
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  )
}

function isDateDisabled(date: Date): boolean {
  if (props.minDate) {
    const minDate = new Date(props.minDate)
    if (date < minDate) return true
  }
  
  if (props.maxDate) {
    const maxDate = new Date(props.maxDate)
    if (date > maxDate) return true
  }
  
  return false
}

function getDateClass(date: DateInfo): string {
  const baseClass = 'w-8 h-8 text-sm rounded hover:bg-gray-100 transition-colors'
  
  let classes = [baseClass]
  
  if (date.isDisabled) {
    classes.push('text-gray-300 cursor-not-allowed hover:bg-transparent')
  } else if (date.isSelected) {
    classes.push('bg-blue-600 text-white hover:bg-blue-700')
  } else if (date.isToday) {
    classes.push('bg-blue-100 text-blue-700 font-semibold')
  } else if (!date.isCurrentMonth) {
    classes.push('text-gray-400')
  } else {
    classes.push('text-gray-900')
  }
  
  return classes.join(' ')
}

function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  
  return props.format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
}

function formatDateTime(date: Date, hour: number, minute: number): string {
  const dateStr = formatDate(date)
  const hourStr = String(hour).padStart(2, '0')
  const minuteStr = String(minute).padStart(2, '0')
  
  if (props.format.includes('HH:mm')) {
    return props.format
      .replace('YYYY', String(date.getFullYear()))
      .replace('MM', String(date.getMonth() + 1).padStart(2, '0'))
      .replace('DD', String(date.getDate()).padStart(2, '0'))
      .replace('HH', hourStr)
      .replace('mm', minuteStr)
  } else {
    return `${dateStr} ${hourStr}:${minuteStr}`
  }
}

function parseDate(value: string | Date): Date | null {
  if (!value) return null
  
  if (value instanceof Date) {
    return value
  }
  
  const date = new Date(value)
  return isNaN(date.getTime()) ? null : date
}

function handleInputClick(event: MouseEvent) {
  event.stopPropagation()
  if (!props.disabled && !props.readonly && !isOpening.value) {
    isOpening.value = true
    showPicker.value = true
    
    // 等待下一个事件循环后重置标志
    nextTick(() => {
      setTimeout(() => {
        isOpening.value = false
      }, 100)
    })
  }
}

function handleInputFocus(event: FocusEvent) {
  focusedInput.value = true
  emit('focus', event)
}

function handleInputBlur(event: FocusEvent) {
  focusedInput.value = false
  emit('blur', event)
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    closePicker()
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (!showPicker.value) {
      showPicker.value = true
    } else {
      confirmSelection()
    }
  }
}

function handleClear() {
  selectedDate.value = null
  selectedHour.value = 0
  selectedMinute.value = 0
  emit('update:modelValue', null)
  emit('change', null)
}

function selectDate(date: DateInfo) {
  if (date.isDisabled) return
  
  selectedDate.value = new Date(date.year, date.month, date.date)
  
  if (!props.enableTime) {
    confirmSelection()
  }
}

function selectToday() {
  const today = new Date()
  selectedDate.value = today
  selectedHour.value = today.getHours()
  selectedMinute.value = today.getMinutes()
  currentYear.value = today.getFullYear()
  currentMonth.value = today.getMonth()
  
  if (!props.enableTime) {
    confirmSelection()
  }
}

function changeMonth(delta: number) {
  const newDate = new Date(currentYear.value, currentMonth.value + delta, 1)
  currentYear.value = newDate.getFullYear()
  currentMonth.value = newDate.getMonth()
}

function updateCalendar() {
  // 当年月选择器变化时更新日历显示
}

function confirmSelection() {
  if (selectedDate.value) {
    let result: string | Date
    
    if (props.enableTime) {
      const dateTime = new Date(selectedDate.value)
      dateTime.setHours(selectedHour.value, selectedMinute.value, 0, 0)
      result = props.format ? formatDateTime(dateTime, selectedHour.value, selectedMinute.value) : dateTime
    } else {
      result = props.format ? formatDate(selectedDate.value) : selectedDate.value
    }
    
    emit('update:modelValue', result)
    emit('change', result)
  }
  
  closePicker()
}

function closePicker() {
  showPicker.value = false
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node
  
  // 检查点击是否在输入框或选择器内部
  if (
    (inputRef.value && inputRef.value.contains(target)) ||
    (pickerRef.value && pickerRef.value.contains(target))
  ) {
    return
  }
  
  // 点击在外部，关闭选择器
  closePicker()
}

// 监听器
watch(() => props.modelValue, (newValue) => {
  const parsed = parseDate(newValue as string | Date)
  if (parsed) {
    selectedDate.value = parsed
    selectedHour.value = parsed.getHours()
    selectedMinute.value = parsed.getMinutes()
    currentYear.value = parsed.getFullYear()
    currentMonth.value = parsed.getMonth()
  } else {
    selectedDate.value = null
    selectedHour.value = 0
    selectedMinute.value = 0
  }
}, { immediate: true })

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>