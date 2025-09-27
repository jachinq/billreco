<template>
  <div>
    <!-- 标签 -->
    <label v-if="label" :for="inputId" class="block text-sm font-medium text-text-muted mb-1">
      {{ label }}
      <span v-if="required" class="text-error-text">*</span>
    </label>

    <!-- 时间选择器 -->
    <div class="border-t border-muted pt-4 mt-4 select-none">
      <div class="flex items-center justify-center space-x-2">
        <div class="flex items-center gap-2">

          <div class="flex flex-col items-center gap-2" @touchmove="(e) => handleMove(e, ChangeType.Hour)"
            @wheel="(e) => handleMove(e, ChangeType.Hour)">
            <!-- 上一小时 -->
            <span v-if="preNumber(selectedHour) > 0"
              class="w-full text-center text-sm text-text-muted cursor-pointer select-none">{{
                formatNum(preNumber(selectedHour)) }}</span>
            <span v-else class="w-full text-center text-sm text-text-muted cursor-pointer select-none">&nbsp;</span>

            <!-- 当前小时 -->
            <input :ref="inputHourRef" type="number" :min="0" :max="23" v-model="selectedHour" :class="inputClass"
              @input="handleInput(ChangeType.Hour)" @focusin="selectAllText" />

            <!-- 下一小时 -->
            <span v-if="nexNumber(selectedHour, 24) < 24"
              class="w-full text-center text-sm text-text-muted cursor-pointer select-none">{{
                formatNum(nexNumber(selectedHour, 24)) }}</span>
            <span v-else class="w-full text-center text-sm text-text-muted cursor-pointer select-none">&nbsp;</span>
          </div>

          <span class="mx-1">:</span>

          <div class="flex flex-col items-center gap-2" @touchmove="(e) => handleMove(e, ChangeType.Minute)"
            @wheel="(e) => handleMove(e, ChangeType.Minute)">
            <!-- 上一分钟 -->
            <span v-if="preNumber(selectedMinute, minuteStep) > 0"
              class="w-full text-center text-sm text-text-muted cursor-pointer select-none">{{
                formatNum(preNumber(selectedMinute, minuteStep)) }}</span>
            <span v-else class="w-full text-center text-sm text-text-muted cursor-pointer select-none">&nbsp;</span>

            <!-- 当前分钟 -->
            <input :ref="inputMinuteRef" type="number" :min="0" :max="59" v-model="selectedMinute" :class="inputClass"
              @input="handleInput(ChangeType.Minute)" @focusin="selectAllText">

            <!-- 下一分钟 -->
            <span v-if="nexNumber(selectedMinute, 60, minuteStep) < 60"
              class="w-full text-center text-sm text-text-muted cursor-pointer select-none">{{
                formatNum(nexNumber(selectedMinute, 60, minuteStep)) }}</span>
            <span v-else class="w-full text-center text-sm text-text-muted cursor-pointer select-none">&nbsp;</span>
          </div>

          <template v-if="props.enableSeconds">
            <span class="mx-1">:</span>

            <div class="flex flex-col items-center gap-2" @touchmove="(e) => handleMove(e, ChangeType.Second)"
              @wheel="(e) => handleMove(e, ChangeType.Second)">
              <!-- 上一秒钟 -->
              <span v-if="preNumber(selectedSecond, secondStep) > 0"
                class="w-full text-center text-sm text-text-muted cursor-pointer select-none">{{
                  formatNum(preNumber(selectedSecond, secondStep)) }}</span>
              <span v-else class="w-full text-center text-sm text-text-muted cursor-pointer select-none">&nbsp;</span>

              <!-- 当前秒钟 -->
              <input :ref="inputSecondRef" type="number" :min="0" :max="59" v-model="selectedSecond" :class="inputClass"
                @input="handleInput(ChangeType.Second)" @focusin="selectAllText">

              <!-- 下一秒钟 -->
              <span v-if="nexNumber(selectedSecond, 60, secondStep) < 60"
                class="w-full text-center text-sm text-text-muted cursor-pointer select-none">{{
                  formatNum(nexNumber(selectedSecond, 60, secondStep)) }}</span>
              <span v-else class="w-full text-center text-sm text-text-muted cursor-pointer select-none">&nbsp;</span>
            </div>
          </template>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'


interface TimeInfo {
  hour: string | number
  minute: string | number
  second: string | number
}
interface Props {
  hour?: number
  minute?: number
  second?: number
  placeholder?: string
  label?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  clearable?: boolean
  enableSeconds?: boolean
  error?: string
  help?: string
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  format: 'YYYY-MM-DD',
  placeholder: '请选择日期',
  disabled: false,
  readonly: false,
  required: false,
  clearable: true,
  enableSeconds: false,
  size: 'md'
})


const emit = defineEmits<{
  change: [value: TimeInfo | null]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const inputId = ref(`datepicker-${Math.random().toString(36).substr(2, 9)}`)

const inputHourRef = ref()
const inputMinuteRef = ref()
const inputSecondRef = ref()

// 选中的时间
const selectedHour = ref<string>('')
const selectedMinute = ref<string>('')
const selectedSecond = ref<string>('')


// 常量
const minuteStep = 1
const secondStep = 1

// 计算属性
const inputClass = computed(() => {
  const baseClass = 'appearance text-center block w-full border-y-1 shadow-sm focus:outline-none focus:ring-1 transition-colors'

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


function formatNum(num: number | string): string {
  return String(num).padStart(2, '0')
}

function preNumber(num: number | string, step: number = 1): number {
  return Math.max(0, Number(num) - step)
}
function nexNumber(num: number | string, max: number, step: number = 1): number {
  return Math.min(max, Number(num) + step)
}

// 处理分钟，5分钟步长
function procMinute(minute: number) {
  let result = minute

  if (minute % minuteStep !== 0) {
    result = Math.round(minute / minuteStep) * minuteStep
  }

  return result
}

enum ChangeType {
  Hour,
  Minute,
  Second
}
const startY = ref(0)
function handleMove(event: TouchEvent | WheelEvent, type: ChangeType) {
  event.preventDefault()
  // console.log('handleTouchMove', event)

  // 计算差值（正数表示下移，负数表示上移）
  let deltaY = 0;
  // 获取当前触摸点 Y 坐标
  if (event instanceof TouchEvent) {
    let currentY = event.touches[0].clientY
    deltaY = currentY - startY.value;
    // 重置 startY
    startY.value = currentY;
  } else if (event instanceof WheelEvent) {
    deltaY = (event as any).wheelDeltaY
  }

  const limitY = 3;
  const moveUp = deltaY < -limitY;
  const moveDown = deltaY > limitY;

  if (moveUp) {
    const maxHour = 24;
    const maxMinute = 60;
    const maxSecond = 60;

    // console.log('上移')
    switch (type) {
      case ChangeType.Hour:
        const nextHour = nexNumber(selectedHour.value, maxHour);
        if (nextHour < maxHour) {
          selectedHour.value = formatNum(nextHour)
        }
        break
      case ChangeType.Minute:
        const nextMin = nexNumber(selectedMinute.value, maxMinute, minuteStep)
        if (nextMin < maxMinute) {
          selectedMinute.value = formatNum(nextMin)
        }
        break
      case ChangeType.Second:
        const nextSec = nexNumber(selectedSecond.value, maxSecond, secondStep)
        if (nextSec < maxSecond) {
          selectedSecond.value = formatNum(nextSec)
        }
        break
    }
  }

  else if (moveDown) {
    //console.log('下移')
    switch (type) {
      case ChangeType.Hour:
        const preHour = preNumber(selectedHour.value);
        if (preHour > 0) {
          selectedHour.value = formatNum(preHour)
        }
        break
      case ChangeType.Minute:
        const preMin = preNumber(selectedMinute.value, minuteStep)
        if (preMin > 0) {
          selectedMinute.value = formatNum(preMin)
        }
        break
      case ChangeType.Second:
        const preSec = preNumber(selectedSecond.value, secondStep)
        if (preSec > 0) {
          selectedSecond.value = formatNum(preSec)
        }
        break
    }
  }
  confirmSelection()
}

function selectAllText(event: any) {
  event.target?.select()
  emit('focus', event)
}

function handleInput(type: ChangeType) {
  switch (type) {
    case ChangeType.Hour:
      const hour = Number(selectedHour.value)
      if (hour >= 0 && hour <= 23) {
        selectedHour.value = formatNum(hour)
      } else {
        selectedHour.value = formatNum(23)
      }
      break
    case ChangeType.Minute:
      const minute = Number(selectedMinute.value)
      if (minute >= 0 && minute <= 59) {
        selectedMinute.value = formatNum(minute)
      } else {
        selectedMinute.value = formatNum(59)
      }
      break
    case ChangeType.Second:
      const second = Number(selectedSecond.value)
      if (second >= 0 && second <= 59) {
        selectedSecond.value = formatNum(second)
      } else {
        selectedSecond.value = formatNum(59)
      }
      break
  }
}

function confirmSelection() {
  emit('change', {
    hour: selectedHour.value,
    minute: selectedMinute.value,
    second: selectedSecond.value
  })
}

// 监听器
watch(() => props, (newValue) => {
  // console.log('change props', newValue)
  const now = new Date();
  if (newValue.hour !== undefined) {
    now.setHours(newValue.hour)
  }
  if (newValue.minute !== undefined) {
    now.setMinutes(procMinute(newValue.minute))
  }
  if (newValue.second !== undefined) {
    now.setSeconds(newValue.second)
  }
  selectedHour.value = formatNum(now.getHours());
  selectedMinute.value = formatNum(now.getMinutes());
  selectedSecond.value = formatNum(now.getSeconds());
}, { immediate: true, deep: true })

</script>
