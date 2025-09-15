<template>
  <div v-if="category" class="flex items-center justify-center " :class="customClass"
    :style="{ backgroundColor: category.color }">
    {{ category.icon }}
  </div>
  <div v-else class="bg-primary flex items-center justify-center" :class="customClass">
    <svg class="text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24" :class="customClass">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
  </div>
</template>

<script setup lang="ts">
import type { Category } from '@/types'
import { computed } from 'vue';
type Size = 'sm' | 'lg' | 'md';
interface Props {
  category?: Category,
  size?: Size,
  round?: 'full' | 'lg' | 'md' | any
}
const props = withDefaults(defineProps<Props>(), {
  category: undefined,
  size: 'lg',
  round: 'lg'
})

const customClass = computed(() => {
  const sizeMap: Record<Size, string> = {
    sm: 'w-5 h-5 text-sm',
    md: 'w-8 h-8 text-md',
    lg: 'w-10 h-10 text-lg'
  }

  const round = 'rounded-' + props.round
  return sizeMap[props.size] + ' ' + round
})

</script>
