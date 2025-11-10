<template>
  <div class="rounded-lg shadow-sm grid p-0 m-0 box-border" v-click-outside="() => focusedInput = false">
    <!-- 键盘提示 -->
    <div v-if="showTips" class="text-xs text-text-secondary p-2 border-b border-secondary">
      💡 支持键盘输入：数字键、+/-、回车(=)、退格、ESC/C(清空)
    </div>

    <!-- 显示屏 -->
    <div class="rounded-md border border-card-muted flex justify-end items-center"
      :class="[focusedInput ? ' outline-none ring-1 ring-offset-0 ring-info-text border-info-text ' : '']"
      @click="focusedInput = true">
      <!-- 计算表达式 -->
      <div class="text-lg text-text-primary px-4 py-2">
        <span class="text-error-text">
          {{ expressionShow }}
        </span>
        <span v-if="expressionShow === ''" class="text-text-muted text-sm select-none">请输入金额</span>
      </div>
    </div>

    <slot name="before">
      <!-- 前置内容 -->
    </slot>

    <!-- 按钮区域 -->
    <div class="grid grid-cols-4 gap-2 mt-2">
      <!-- 数字按钮和运算符 -->
      <button v-for="btn in buttons" :key="btn.value" :class="btn.class"
        @click.stop.prevent="() => btn.onClick && btn.onClick(btn.value)">
        {{ btn.label }}
      </button>
      <button
        class="py-3 px-4 bg-info-bg hover:bg-info-bg/50 active:bg-info-bg/70 text-text-secondary rounded-lg font-medium transition-colors cursor-pointer flex items-center justify-center"
        @click.stop.prevent="calculate">
        <template v-if="loading">
          <div class="animate-spin rounded-full border-current border-t-transparent" :style="{width: '1em', height: '1em', borderWidth: '2px'}"></div>
        </template>
        <template v-else>
          {{ confirmLabel }}
        </template>
      </button>
    </div>

    <slot name="after">
      <!-- 后置内容 -->
    </slot>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
// import BaseButton from './BaseButton.vue'

interface Props {
  initialValue?: string | number
  precision?: number // 小数位精度
  showTips?: boolean
  confirmLabel?: string
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialValue: '0',
  precision: 2,
  showTips: false,
  confirmLabel: '完成',
  loading: false
})

const emit = defineEmits<{
  result: [value: number]
  confirm: []
  input: [value: string]
}>()

// 状态管理
const expressionShow = ref(String(props.initialValue))
const focusedInput = ref(true)
const isCalculating = ref(false)
const confirmLabel = ref(props.confirmLabel) // 计算按钮文字

interface Button {
  value: string
  label: string
  type: 'number' | 'operator' | 'clear' | 'confirm' | 'delete'
  class?: string,
  onClick?: (value: string) => void
}

// 按钮配置
const buttons: Button[] = [
  { value: '7', label: '7', type: 'number' },
  { value: '8', label: '8', type: 'number' },
  { value: '9', label: '9', type: 'number' },
  { value: 'delete', label: '删除', type: 'delete' },

  { value: '4', label: '4', type: 'number' },
  { value: '5', label: '5', type: 'number' },
  { value: '6', label: '6', type: 'number' },
  { value: '+', label: '+', type: 'operator' },

  { value: '1', label: '1', type: 'number' },
  { value: '2', label: '2', type: 'number' },
  { value: '3', label: '3', type: 'number' },
  { value: '-', label: '-', type: 'operator' },

  { value: 'clear', label: '清空', type: 'clear' },
  { value: '0', label: '0', type: 'number' },
  { value: '.', label: '.', type: 'number' },
  // { value: '=', label: confirmLabel, type: 'confirm' },

]

buttons.forEach(btn => {
  if (btn.type === 'number' || btn.type === 'operator') {
    btn.class = 'py-3 px-4 rounded-lg font-medium transition-colors active:bg-card-secondary hover:bg-card-secondary/50 text-text-primary cursor-pointer'
    btn.onClick = (value: string) => {
      handleInput(value, btn.type)
    }
  }
  if (btn.type === 'clear') {
    // col-span-2
    btn.class = 'py-3 px-4 bg-error-bg hover:bg-error-hover text-error-text rounded-lg font-medium transition-colors'
    btn.onClick = clear
  }
  if (btn.type === 'delete') {
    btn.class = 'py-3 px-4 bg-card-secondary hover:bg-card-secondary/50 text-text-secondary rounded-lg font-medium transition-colors'
    btn.onClick = deleteLast
  }
  if (btn.type === 'confirm') {
    btn.class = 'py-3 px-4 bg-info-bg hover:bg-info-bg/50 text-text-secondary rounded-lg font-medium transition-colors'
    btn.onClick = calculate
  }

  btn.class += ' cursor-pointer select-none'
})

// 处理输入
function handleInput(value: string, type: string) {
  focusedInput.value = true
  if (type === 'number') {
    handleNumberInput(value)
  } else {
    confirmLabel.value = '='
    isCalculating.value = true
    handleOperatorInput(value as '+' | '-')
  }
  emit('input', expressionShow.value)
}

// 处理数字输入
function handleNumberInput(value: string) {
  const { f, s, onlyOne } = parseNumber();
  // 只有第一个数字，并且超过了小数位，禁止输入
  if (onlyOne && !canInputNumber(String(f))) {
    return
  } else {
    // 有第二个数字，并且超过了小数位，禁止输入
    if (!canInputNumber(String(s))) {
      return
    }
  }

  // 处理输入小数点
  if (value === '.') {
    // 判断第一个数字是否还能输入小数点
    if (onlyOne && String(f).indexOf('.') != -1) {
      return
    }
    // 判断第二个数字是否还能输入小数点
    if (!onlyOne && String(s).indexOf('.') != -1) {
      return
    }
  }

  // 处理输入0
  if (value === '0') {
    if (expressionShow.value === '0') {
      return
    }
  }
  expressionShow.value += value
}

// 处理运算符输入
function handleOperatorInput(op: '+' | '-') {
  let exp = expressionShow.value;
  if (exp.endsWith('+') || exp.endsWith('-') || exp.endsWith('.')) {
    return
  }
  if (exp.indexOf('-') == 0) {
    exp = exp.slice(1);
  }
  if (exp.indexOf('+') > 0 || exp.indexOf('-') > 0) {
    calculate()
  }
  nextTick(() => {
    expressionShow.value = expressionShow.value + op
  })
}

// 计算结果
function calculate() {
  // 触发输入事件
  emit('input', expressionShow.value);

  if (expressionShow.value.length <= 0) {
    console.log('express is empty')
    emit('result', 0)
    return
  }
  if (expressionShow.value.endsWith('+') || expressionShow.value.endsWith('-')) {
    expressionShow.value += '0'
  }
  try {
    const { f, s, op, onlyOne } = parseNumber()
    let result = 0;
    if (onlyOne) {
      result = f
    } else {
      switch (op) {
        case '+':
          result = f + s
          break
        case '-':
          result = f - s
          break
      }
      // 处理精度
      result = Math.round(result * Math.pow(10, props.precision)) / Math.pow(10, props.precision)
    }
    console.log('cal result', result, { f, s, op })


    // 更新显示为计算结果
    expressionShow.value = String(result)

    // 如果是计算完成，则触发结果事件
    if (!isCalculating.value) {
      emit('result', result)
      emit('confirm')
      return
    }

    // 处理为完成状态
    confirmLabel.value = props.confirmLabel
    isCalculating.value = false
    emit('result', result)
  } catch (e) { // 不是数字
    console.error('cal error number', e);
    return
  }


}

// 清除
function clear() {
  isCalculating.value = false
  confirmLabel.value = props.confirmLabel
  expressionShow.value = ''
  emit('result', 0)
  emit('input', expressionShow.value)
}

// 删除最后一位
function deleteLast() {
  if (expressionShow.value.length > 0) {
    expressionShow.value = expressionShow.value.slice(0, -1)
  }
  const { f, onlyOne } = parseNumber();
  if (onlyOne) {
    isCalculating.value = false
    confirmLabel.value = props.confirmLabel
    emit('input', expressionShow.value)
    emit('result', f)
  }
}

function canInputNumber(num: string) {
  let dotIndex = num.lastIndexOf('.');
  // console.log('dotIndex', dotIndex + 2, expressionShow.value.length - 1);
  if (dotIndex != -1) {
    let exp = num.slice(dotIndex + 1);
    if (exp.length >= props.precision) {
      return false
    }
  }
  return true
}

function parseNumber() {
  let exp = expressionShow.value;
  const num = Number(exp);
  // console.log('cal parse num', num);
  if (isNaN(num)) {
    console.log('cal split', exp)

    // -9-1 , -9+1 这种情况
    let isMinus = ''
    if (exp.indexOf('-') == 0) {
      exp = exp.slice(1)
      isMinus = '-';
    }

    let op = '';
    if (exp.indexOf('+') > 0) {
      op = '+'
    } else if (exp.indexOf('-') > 0) {
      op = '-'
    } else {
      console.log('cal error operator', exp)


    }
    const nums = exp.split(op);
    console.log('cal split', nums)
    const fStr = isMinus + nums[0];
    const sStr = nums[1];
    const f = Number(fStr);
    const s = Number(sStr);
    return {
      f, s, op, onlyOne: false, fStr, sStr
    }
  }
  return { f: num, s: 0, op: '', onlyOne: true, fStr: String(num), sStr: '' }
}

// 处理键盘事件
function handleKeyDown(event: KeyboardEvent) {
  if (!focusedInput.value) {
    return
  }
  // 阻止默认行为，避免影响其他组件
  event.preventDefault()
  event.stopPropagation()

  const key = event.key

  // 数字键 0-9
  if (/^[0-9]$/.test(key)) {
    handleInput(key, 'number')
  }
  // 小数点
  else if (key === '.' || key === ',') {
    handleInput('.', 'number')
  }
  // 加号
  else if (key === '+') {
    handleInput('+', 'operator')
  }
  // 减号
  else if (key === '-') {
    handleInput('-', 'operator')
  }
  // 等号
  else if (key === '=') {
    calculate()
  }
  // 回车
  else if (key === 'Enter') {
    if (confirmLabel.value === '=') {
      isCalculating.value = true
    } else {
      isCalculating.value = false
    }
    calculate()
  }
  // 退格键
  else if (key === 'Backspace') {
    deleteLast()
  }
  // 删除键或清空
  else if (key === 'Delete' || key === 'Escape') {
    clear()
  }
  // C键清空
  else if (key.toLowerCase() === 'c') {
    clear()
  }
}

// 组件挂载时添加键盘事件监听
onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
})

// 组件卸载时移除键盘事件监听
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
})

watch(() => props.initialValue, (value) => {
  expressionShow.value = String(value)
}, { immediate: true })
</script>