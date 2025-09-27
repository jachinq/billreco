<template>
  <div class="w-full flex items-center justify-center py-2 bg-card-primary hover:bg-card-primary/50 active:bg-card-primary/70 cursor-pointer " @click="backToTop">
    <component :is="iconMap.arrowUp"
      class="w-6 h-6 sm:w-8 sm:h-8 fill-text-secondary hover:fill-info-text" />
  </div>
</template>

<script setup lang="ts">
import { iconMap } from './icon';


function backToTop() {
  // 开启丝滑滚动
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}
</script>