<template>
  <div class="bg-primary rounded-lg shadow-sm border border-secondary">
    <!-- 键盘提示 -->
    <div class="text-xs text-text-secondary p-2 border-b border-secondary">
      💡 支持键盘输入：数字键、+/-、回车(=)、退格、ESC/C(清空)
    </div>
    
    <!-- 显示屏 -->
    <div class="mb-2">
      <div class="bg-card-primary rounded-lg p-4 border border-card-secondary">
        <!-- 计算表达式 -->
        <div class="text-sm text-text-primary mb-1 min-h-[20px]">
          {{ expression || '&nbsp;' }}
        </div>
        <!-- 当前输入/结果 -->
        <div class="text-xl sm:text-2xl font-mono text-right text-text-primary min-h-[32px]">
          {{ displayValue }}
        </div>
      </div>
    </div>

    <!-- 按钮区域 -->
    <div class="grid grid-cols-4 gap-2">

      <!-- 数字按钮和运算符 -->
      <button v-for="btn in buttons" 
        :key="btn.value" 
        :class="btn.class" 
        @click.stop.prevent="() => btn.onClick && btn.onClick(btn.value)">
        {{ btn.label }}
      </button>
    </div>

    <!-- 结果确认按钮 -->
    <div v-if="showConfirm" class="mt-3 flex space-x-2 justify-center">
      <BaseButton type="secondary" size="sm" @click="cancelResult">
        取消
      </BaseButton>
      <BaseButton type="primary" size="sm" @click="confirmResult">
        确认使用结果
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import BaseButton from './BaseButton.vue'

interface Props {
  initialValue?: string | number
  precision?: number // 小数位精度
}

const props = withDefaults(defineProps<Props>(), {
  initialValue: '0',
  precision: 2
})

const emit = defineEmits<{
  result: [value: number]
  cancel: []
}>()

// 状态管理
const currentInput = ref(String(props.initialValue))
const operator = ref<'+' | '-' | null>(null)
const previousValue = ref<number | null>(null)
const expression = ref('')
const hasCalculated = ref(false)
const showConfirm = ref(false)
const lastResult = ref<number | null>(null)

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
  { value: '=', label: '=', type: 'confirm' },

]

buttons.forEach(btn => {
  if (btn.type === 'number' || btn.type === 'operator') {
    btn.class = 'py-3 px-4 rounded-lg font-medium transition-colors bg-card-primary hover:bg-card-primary/50 text-text-primary cursor-pointer'
    btn.onClick = (value: string) => {
      handleInput(value, btn.type)
    }
  }
  // if (btn.type === 'number') {
  //   btn.class += 'bg-gray-50 hover:bg-gray-100 text-gray-900'
  // } 
  // else if (btn.type === 'operator') {
  //   btn.class += 'bg-orange-100 hover:bg-orange-200 text-orange-700'
  // }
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

  btn.class += ' cursor-pointer'
})

// 显示值
const displayValue = computed(() => {
  if (hasCalculated.value && lastResult.value !== null) {
    return formatNumber(lastResult.value)
  }
  return currentInput.value || '0'
})

// 处理输入
function handleInput(value: string, type: string) {
  if (type === 'number') {
    handleNumberInput(value)
  } else {
    handleOperatorInput(value as '+' | '-')
  }
}

// 处理数字输入
function handleNumberInput(value: string) {
  if (hasCalculated.value) {
    // 如果刚计算完，重新开始输入
    currentInput.value = value === '.' ? '0.' : value
    hasCalculated.value = false
    showConfirm.value = false
    expression.value = ''
  } else {
    if (value === '.') {
      // 处理小数点
      if (!currentInput.value.includes('.')) {
        currentInput.value = currentInput.value === '0' ? '0.' : currentInput.value + '.'
      }
    } else {
      // 处理数字
      if (currentInput.value === '0') {
        currentInput.value = value
      } else {
        currentInput.value += value
      }
    }
  }
}

// 处理运算符输入
function handleOperatorInput(op: '+' | '-') {
  if (hasCalculated.value) {
    // 如果刚计算完，使用结果继续计算
    previousValue.value = lastResult.value
    hasCalculated.value = false
    showConfirm.value = false
  } else if (operator.value && previousValue.value !== null) {
    // 如果已有运算符，先计算当前结果
    calculate()
    if (lastResult.value !== null) {
      previousValue.value = lastResult.value
    }
  } else {
    previousValue.value = parseFloat(currentInput.value) || 0
  }

  operator.value = op
  expression.value = `${formatNumber(previousValue.value!)} ${op}`
  currentInput.value = '0'
}

// 计算结果
function calculate() {
  if (operator.value && previousValue.value !== null) {
    const current = parseFloat(currentInput.value) || 0
    let result: number

    switch (operator.value) {
      case '+':
        result = previousValue.value + current
        break
      case '-':
        result = previousValue.value - current
        break
      default:
        result = current
    }

    // 处理精度
    result = Math.round(result * Math.pow(10, props.precision)) / Math.pow(10, props.precision)

    lastResult.value = result
    expression.value = `${formatNumber(previousValue.value)} ${operator.value} ${formatNumber(current)} =`
    hasCalculated.value = true
    showConfirm.value = true

    // 重置运算符和前值
    operator.value = null
    previousValue.value = null
  }
}

// 清除
function clear() {
  currentInput.value = '0'
  operator.value = null
  previousValue.value = null
  expression.value = ''
  hasCalculated.value = false
  showConfirm.value = false
  lastResult.value = null
}

// 删除最后一位
function deleteLast() {
  if (hasCalculated.value) {
    // 如果刚计算完，清除结果重新输入
    clear()
  } else {
    if (currentInput.value.length > 1) {
      currentInput.value = currentInput.value.slice(0, -1)
    } else {
      currentInput.value = '0'
    }
  }
}

// 确认结果
function confirmResult() {
  if (lastResult.value !== null) {
    emit('result', lastResult.value)
    clear()
  }
}

// 取消结果
function cancelResult() {
  emit('cancel')
  clear()
}

// 格式化数字显示
function formatNumber(num: number): string {
  // 移除末尾的0和小数点
  return parseFloat(num.toFixed(props.precision)).toString()
}

// 处理键盘事件
function handleKeyDown(event: KeyboardEvent) {
  // 阻止默认行为，避免影响其他组件
  event.preventDefault()
  event.stopPropagation()
  
  const key = event.key
  
  // 数字键 0-9
  if (/^[0-9]$/.test(key)) {
    handleNumberInput(key)
  }
  // 小数点
  else if (key === '.' || key === ',') {
    handleNumberInput('.')
  }
  // 加号
  else if (key === '+') {
    handleOperatorInput('+')
  }
  // 减号
  else if (key === '-') {
    handleOperatorInput('-')
  }
  // 等号或回车
  else if (key === '=' || key === 'Enter') {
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
</script>