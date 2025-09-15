<template>
  <teleport to="body">
    <transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0"
      enter-to-class="opacity-100" leave-active-class="transition duration-200 ease-in" leave-from-class="opacity-100"
      leave-to-class="opacity-0">
      <div v-if="modelValue" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog"
        aria-modal="true">
        <!-- 背景遮罩 -->
        <div class="fixed inset-0 bg-primary opacity-80 transition-opacity z-[-10]" aria-hidden="true" @click="handleBackdropClick"></div>

        <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <!-- 占位元素，用于垂直居中 -->
          <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

          <!-- 模态框内容 -->
          <transition enter-active-class="transition duration-300 ease-out transform"
            enter-from-class="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enter-to-class="opacity-100 translate-y-0 sm:scale-100"
            leave-active-class="transition duration-200 ease-in transform"
            leave-from-class="opacity-100 translate-y-0 sm:scale-100"
            leave-to-class="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95">
            <div v-if="modelValue" :class="modalClass">
              <!-- 头部 -->
              <div v-if="title || $slots.header" class="px-6 py-4 border-b border-muted">
                <div class="flex items-center justify-between">
                  <h3 v-if="title" class="text-lg font-medium text-text-primary">
                    {{ title }}
                  </h3>
                  <slot name="header"></slot>

                  <button v-if="closable" type="button" class="text-text-secondary hover:text-text-muted cursor-pointer focus:outline-none"
                    @click="handleClose">
                    <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- 内容 -->
              <div class="px-6 py-4">
                <slot></slot>
              </div>

              <!-- 底部 -->
              <div v-if="$slots.footer" class="px-6 py-4 border-t border-muted bg-secondary">
                <slot name="footer"></slot>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'

interface Props {
  modelValue: boolean
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  closable?: boolean
  closeOnBackdrop?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  closable: true,
  closeOnBackdrop: true
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
}>()

const modalClass = computed(() => {
  const baseClass = 'inline-block align-bottom bg-card-primary rounded-lg text-left shadow-xl transform transition-all sm:my-8 sm:align-middle'

  const sizeClass = {
    sm: 'sm:max-w-sm w-full',
    md: 'sm:max-w-md w-full',
    lg: 'sm:max-w-lg w-full',
    xl: 'sm:max-w-2xl w-full',
    full: 'sm:max-w-6xl w-full'
  }[props.size]

  return `${baseClass} ${sizeClass}`
})

function handleClose() {
  emit('update:modelValue', false)
  emit('close')
}

function handleBackdropClick() {
  console.log('backdrop clicked') 
  if (props.closeOnBackdrop) {
    handleClose()
  }
}

// 监听ESC键
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && props.closable) {
        handleClose()
      }
    }
    document.addEventListener('keydown', handleEsc)

    // 清理事件监听器
    return () => {
      document.removeEventListener('keydown', handleEsc)
    }
  }
})
</script>
