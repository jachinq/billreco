<template>
  <div class="relative">
    <!-- 标签 -->
    <label v-if="label" :for="inputId" class="block text-sm font-medium text-text-muted mb-1">
      {{ label }}
      <span v-if="required" class="text-error-text">*</span>
    </label>

    <slot name="show" v-if="customShow"></slot>

    <!-- 输入框 -->
    <div v-if="!customShow" class="relative">
      <input ref="inputRef" :id="inputId" type="text" v-model="modelValue" :placeholder="placeholder"
        :disabled="disabled" :readonly="readonly" :class="inputClass" @click="handleInputClick"
        @focus="handleInputFocus" @blur="handleInputBlur" @keydown="handleKeydown" />

      <!-- 图标 -->
      <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
        <svg class="h-5 w-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>

      <!-- 清除按钮 -->
      <button v-if="clearable && modelValue && !disabled" type="button"
        class="absolute inset-y-0 right-8 pr-1 flex items-center text-text-secondary hover:text-text-muted"
        @click.stop="handleClear">
        <svg class="h-4 w-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- 日期选择器弹出层 -->
    <BaseModal :model-value="showPicker">
      <div ref="pickerRef" @click.stop>
        <template v-if="!hideDate">
          <!-- 年月选择器 -->
          <div class="flex items-center justify-between mb-4">
            <button type="button" class="p-1 hover:bg-secondary rounded" @click="changeMonth(-1)">
              <component :is="iconMap.arrowLeft" class="w-4 h-4" />
            </button>

            <div class="flex items-center space-x-2">
              <select v-model="currentYear"
                class="text-sm border border-muted rounded px-2 py-1 focus:outline-none focus:border-info-border"
                @change="updateCalendar">
                <option v-for="year in yearOptions" :key="year" :value="year" class="bg-primary text-text-secondary">
                  {{ year }}年
                </option>
              </select>

              <select v-model="currentMonth"
                class="text-sm border border-muted rounded px-2 py-1 focus:outline-none focus:border-info-border"
                @change="updateCalendar">
                <option v-for="(month, index) in monthNames" :key="index" :value="index"
                  class="bg-primary text-text-secondary">
                  {{ month }}
                </option>
              </select>
            </div>

            <button type="button" class="p-1 hover:bg-secondary rounded" @click="changeMonth(1)">
              <component :is="iconMap.arrowRight" class="w-4 h-4" />
            </button>
          </div>

          <!-- 星期标题 -->
          <div class="grid grid-cols-7 gap-1 ">
            <div v-for="day in weekDays" :key="day" class="text-center text-xs font-medium text-text-muted py-2">
              {{ day }}
            </div>
          </div>

          <!-- 日期网格 -->
          <div class="grid grid-cols-7 gap-1 ">
            <button v-for="date in calendarDates" :key="`${date.year}-${date.month}-${date.date}`" type="button"
              :class="getDateClass(date)" @click="selectDate(date)">
              {{ date.date }}
            </button>
          </div>
        </template>
        <div v-else class="grid gap-2">
          <span class="text-sm sm:text-base font-medium text-text-secondary">选择日期</span>
          <span class="text-info-text" @click="hideDate = false">{{ displayValue?.substring(0, 10) || '请选择日期' }}</span>
        </div>

        <!-- 时间选择器 -->
        <div v-if="props.enableTime">
          <TimePicker size="sm" @change="handleTimeChange" :hour="selectedHour" :minute="selectedMinute" @focus="hideDate=true"/>
        </div>

        <!-- 操作按钮 -->
        <div class="flex items-center justify-between mt-4 pt-4 border-t border-muted">
          <button type="button" class="text-sm text-info-text hover:text-info-hover" @click="selectToday">
            今天
          </button>

          <div class="flex space-x-2">
            <button type="button" class="px-3 py-1 text-sm text-text-secondary hover:text-text-muted  "
              @click="closePicker">
              取消
            </button>
            <button type="button" class="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
              @click="confirmSelection">
              确定
            </button>
          </div>
        </div>
        <!-- 组件本身的错误提示 -->
        <div class="flex items-end flex-col mt-1">
          <span v-if="errorSon" class="text-right text-sm text-error-text">{{ errorSon }}</span>
        </div>
      </div>
    </BaseModal>

    <!-- 父组件展示的错误提示 -->
    <p v-if="error" class="mt-1 text-sm text-error-text">{{ error }}</p>

    <!-- 帮助文本 -->
    <p v-if="help && !error" class="mt-1 text-sm text-gray-500">{{ help }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { iconMap } from '@/components/icon'
import BaseModal from './BaseModal.vue'
import TimePicker from './TimePicker.vue'
import { _ } from 'node_modules/tailwindcss/dist/colors-b_6i0Oi7'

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
  customShow?: boolean
  show?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  format: 'YYYY-MM-DD',
  placeholder: '请选择日期',
  disabled: false,
  readonly: false,
  required: false,
  clearable: true,
  enableTime: false,
  size: 'md',
  customShow: false,
  show: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | Date | null]
  change: [value: string | Date | null]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  close: []
}>()

const inputId = ref(`datepicker-${Math.random().toString(36).substr(2, 9)}`)
const inputRef = ref<HTMLElement>()
const pickerRef = ref<HTMLElement>()
const showPicker = ref(false)
const focusedInput = ref(false)
const isOpening = ref(false)
const errorSon = ref('')
const hideDate = ref(false)

// 当前显示的年月
const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth())

// 选中的日期时间
const selectedDate = ref<Date | null>(null)
const selectedHour = ref<number>(0)
const selectedMinute = ref<number>(0)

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
    stateClass = 'border-muted focus:border-blue-500 focus:ring-blue-500'
  }

  return `${baseClass} ${sizeClass} ${stateClass}`
})

const modelValue = ref();
const displayValue = ref();
const handleChange = () => {
  errorSon.value = ''
  if (!selectedDate.value) return ''

  if (props.enableTime) {
    if (selectedHour.value) {
      selectedDate.value.setHours(selectedHour.value)
    }
    if (selectedMinute.value) {
      selectedDate.value.setMinutes(selectedMinute.value)
    }
    const datetime = formatDateTime(selectedDate.value)
    displayValue.value = datetime.substring(0, datetime.length - 3)
  } else {
    displayValue.value = formatDate(selectedDate.value)
  }
}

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
  const baseClass = 'h-10 rounded hover:bg-info-bg/50 transition-colors text-center cursor-pointer'

  let classes = [baseClass]

  if (date.isDisabled) {
    classes.push('text-text-muted cursor-not-allowed hover:bg-transparent')
  } else if (date.isSelected) {
    classes.push('bg-info-bg text-info-text hover:bg-info-bg')
  } else if (date.isToday) {
    classes.push('text-info-text hover:bg-info-bg')
  } else if (!date.isCurrentMonth) {
    classes.push('text-text-primary')
  } else {
    classes.push('text-text-secondary')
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

function formatDateTime(date: Date): string {
  const dateStr = formatDate(date)
  const hourStr = String(date.getHours()).padStart(2, '0')
  const minuteStr = String(date.getMinutes()).padStart(2, '0')
  const secondStr = String(date.getSeconds()).padStart(2, '0')

  if (props.format.includes('HH:mm')) {
    return props.format
      .replace('YYYY', String(date.getFullYear()))
      .replace('MM', String(date.getMonth() + 1).padStart(2, '0'))
      .replace('DD', String(date.getDate()).padStart(2, '0'))
      .replace('HH', hourStr)
      .replace('mm', minuteStr)
      .replace('ss', secondStr)
  } else {
    return `${dateStr} ${hourStr}:${minuteStr}:${secondStr}`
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
  emit('update:modelValue', null)
  emit('change', null)
}

function selectDate(date: DateInfo) {
  if (date.isDisabled) return

  selectedDate.value = new Date(date.year, date.month, date.date)

  handleChange()
}

function selectToday() {
  const today = new Date()
  selectedDate.value = today
  currentYear.value = today.getFullYear()
  currentMonth.value = today.getMonth()

  handleChange()
}

function changeMonth(delta: number) {
  const newDate = new Date(currentYear.value, currentMonth.value + delta, 1)
  currentYear.value = newDate.getFullYear()
  currentMonth.value = newDate.getMonth()
  errorSon.value = ''
  selectedDate.value = null
}

function updateCalendar() {
  errorSon.value = ''
  // const day = selectedDate.value?.getDay() || 1;
  // displayValue.value = formatDate(new Date(currentYear.value, currentMonth.value, day))
  // console.log(displayValue.value)
  selectedDate.value = null
}

function handleTimeChange(data: any) {
  errorSon.value = ''
  selectedHour.value = Number(data.hour)
  selectedMinute.value = Number(data.minute)
  selectedDate.value?.setHours(data.hour)
  selectedDate.value?.setMinutes(data.minute)
  handleChange()
  // console.log(selectedDate.value);
}

function confirmSelection() {
  if (selectedDate.value) {
    handleChange()

    modelValue.value = displayValue.value + ':00';
    emit('update:modelValue', modelValue.value)
    emit('change', modelValue.value)
    closePicker()
  } else {
    errorSon.value = '请选择日期'
  }
}

function closePicker() {
  if (props.customShow) {
    console.log("???")
    emit("close")
  } else {
    showPicker.value = false
  }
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

  if (!props.customShow) {
    // 点击在外部，关闭选择器
    closePicker()
  }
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
  handleChange()
  modelValue.value = displayValue.value;
}, { immediate: true })

watch(() => props.show, (newValue) => {
  if (props.customShow) {
    showPicker.value = newValue
  }
}, { immediate: true })

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>