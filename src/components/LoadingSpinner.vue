<template>
  <div :class="containerClass">
    <div :class="spinnerClass">
      <div class="animate-spin rounded-full border-current border-t-transparent" :style="spinnerStyle"></div>
    </div>
    <p v-if="text" :class="textClass">{{ text }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  overlay?: boolean
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  overlay: false,
  color: 'blue'
})

const containerClass = computed(() => {
  const baseClass = 'flex flex-col items-center justify-center'
  
  if (props.overlay) {
    return `${baseClass} fixed inset-0 bg-white bg-opacity-75 z-50`
  }
  
  return `${baseClass} py-8`
})

const spinnerClass = computed(() => {
  const colorClass = {
    blue: 'text-blue-600',
    red: 'text-error-text',
    green: 'text-green-600',
    gray: 'text-gray-600'
  }[props.color] || 'text-blue-600'
  
  return colorClass
})

const spinnerStyle = computed(() => {
  const sizes = {
    sm: { width: '1rem', height: '1rem', borderWidth: '2px' },
    md: { width: '2rem', height: '2rem', borderWidth: '3px' },
    lg: { width: '3rem', height: '3rem', borderWidth: '4px' }
  }
  
  const size = sizes[props.size]
  return {
    width: size.width,
    height: size.height,
    borderWidth: size.borderWidth
  }
})

const textClass = computed(() => {
  const baseClass = 'mt-2 text-gray-600'
  
  const sizeClass = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  }[props.size]
  
  return `${baseClass} ${sizeClass}`
})
</script>
