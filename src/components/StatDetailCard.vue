<template>
  <div @click="handleClick" class="grid relative">

    <div class="flex items-center gap-2">
      <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: category.color }"></div>
      <div :style="{ width: category.percentage }" class="h-8 bg-text-primary/15 min-w-fit flex items-center justify-start rounded-r-lg px-2 gap-2">
        <span class="text-sm break-none">{{ category.category_name }}</span>
        <span class="text-sm text-text-muted">{{ category.percentage }}</span>
      </div>
    </div>


    <div class="absolute right-2 flex items-center h-8">
      <span class="text-sm text-error-text font-bold">{{ formatAmount(category.amount) }}</span>
      <span class="mx-1">·</span>
      <span class="text-xs">{{ category.bills.length || 0 }} 条</span>
    </div>

  </div>


</template>


<script setup lang="ts">
import { CategoryStats } from '@/types';
import { formatAmount } from '@/utils';
import { useRouter } from 'vue-router';

const router = useRouter();
interface Props {
  type: 'expense' | 'income'
  category: CategoryStats
  enableDetail?: boolean
}

const prop = withDefaults(defineProps<Props>(), {
  enableDetail: true,
})

function handleClick() {
  if (!prop.enableDetail) return;
  const url = `/category-stats?id=${prop.category.category_id}&type=${prop.type}`
  console.log(url, prop.category);
  router.push(url)
}

</script>
