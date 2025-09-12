<template>
  <BaseModal
    :model-value="modelValue"
    :title="title"
    size="sm"
    :closable="closable"
    :close-on-backdrop="closeOnBackdrop"
    @update:model-value="handleClose"
    @close="handleCancel"
  >
    <!-- 图标区域 -->
    <div class="flex items-center" v-if="showIcon">
      <div :class="iconClass">
        <component :is="currentIcon" />
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="text-center">
      <p v-if="message" class="leading-relaxed" :class="textClass">{{ message }}</p>
      <slot v-else></slot>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex justify-end space-x-3">
        <BaseButton
          v-if="showCancel"
          type="secondary"
          size="sm"
          @click="handleCancel"
          :disabled="loading"
        >
          {{ cancelText }}
        </BaseButton>
        <BaseButton
          :type="confirmButtonType"
          size="sm"
          @click="handleConfirm"
          :loading="loading"
        >
          {{ confirmText }}
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'
import { iconMap } from './icon'

interface Props {
  modelValue: boolean
  title?: string
  message?: string
  type?: 'info' | 'warning' | 'danger' | 'success'
  confirmText?: string
  cancelText?: string
  showCancel?: boolean
  showIcon?: boolean
  closable?: boolean
  closeOnBackdrop?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '确认',
  type: 'warning',
  confirmText: '确定',
  cancelText: '取消',
  showCancel: true,
  showIcon: true,
  closable: true,
  closeOnBackdrop: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  cancel: []
}>()

const loading = ref(false)

// 当前图标组件
const currentIcon = computed(() => {
  return iconMap[props.type]
})

// 图标样式
const iconClass = computed(() => {
  const baseClass = 'flex items-center justify-center w-12 h-12 mx-auto mb-4 rounded-full'
  const typeClass = {
    warning: 'bg-warning-bg text-warning-text',
    danger: 'bg-error-bg text-error-text',
    info: 'bg-info-bg text-info-text',
    success: 'bg-success-bg text-success-text'
  }[props.type]
  
  return `${baseClass} ${typeClass}`
})

const textClass = computed(() => {
  return {
    warning: 'text-warning-text',
    danger: 'text-error-text',
    info: 'text-info-text',
    success: 'text-success-text'
  }[props.type]
})

// 确认按钮类型
const confirmButtonType = computed(() => {
  return {
    warning: 'warning',
    danger: 'danger',
    info: 'primary',
    success: 'success'
  }[props.type] as 'warning' | 'danger' | 'primary' | 'success'
})

// 处理确认
async function handleConfirm() {
  loading.value = true
  try {
    emit('confirm')
    // 延迟关闭以显示加载状态
    await new Promise(resolve => setTimeout(resolve, 100))
    handleClose()
  } finally {
    loading.value = false
  }
}

// 处理取消
function handleCancel() {
  emit('cancel')
  handleClose()
}

// 关闭弹窗
function handleClose() {
  emit('update:modelValue', false)
}
</script>