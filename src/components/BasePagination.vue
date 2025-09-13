<template>
  <div v-if="totalPages > 1" class="border-t border-gray-200 px-6 py-4">
    <div class="flex items-center justify-between">
      <!-- 显示信息 -->
      <div class="text-sm text-text-muted">
        显示第 {{ (currentPage - 1) * pageSize + 1 }} -
        {{ Math.min(currentPage * pageSize, total) }}
        条，共 {{ total }} 条
      </div>
      
      <!-- 分页控件 -->
      <div class="flex items-center space-x-2">
        <!-- 上一页按钮 -->
        <BaseButton 
          type="secondary" 
          size="sm" 
          :disabled="currentPage <= 1"
          @click="handlePageChange(currentPage - 1)"
        >
          <component :is="iconMap.arrowLeft" class="w-4 h-4" />
        </BaseButton>

        <!-- 页码按钮 -->
        <div class="flex items-center space-x-1">
          <button 
            v-for="page in visiblePages" 
            :key="page" 
            :class="[
              'px-3 py-1 text-sm rounded transition-colors',
              page === currentPage
                ? 'bg-info-bg text-text-muted'
                : 'text-text-secondary hover:bg-info-hover'
            ]" 
            @click="handlePageChange(page)"
          >
            {{ page }}
          </button>
        </div>

        <!-- 下一页按钮 -->
        <BaseButton 
          type="secondary" 
          size="sm" 
          :disabled="currentPage >= totalPages"
          @click="handlePageChange(currentPage + 1)"
        >
          <component :is="iconMap.arrowRight" class="w-4 h-4" />
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from './BaseButton.vue'
import { iconMap } from './icon'

interface Props {
  /** 当前页码 */
  currentPage: number
  /** 每页显示数量 */
  pageSize: number
  /** 总数据条数 */
  total: number
  /** 总页数 */
  totalPages: number
}

interface Emits {
  /** 页码改变事件 */
  (e: 'page-change', page: number): void
}

const props = withDefaults(defineProps<Props>(), {
  currentPage: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0
})

const emit = defineEmits<Emits>()

// 可见的分页页码
const visiblePages = computed(() => {
  const current = props.currentPage
  const total = props.totalPages
  const pages: number[] = []

  if (total <= 7) {
    // 总页数小于等于7页，显示所有页码
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    // 总页数大于7页，智能显示页码
    if (current <= 4) {
      // 当前页在前4页，显示前5页
      pages.push(1, 2, 3, 4, 5)
    } else if (current >= total - 3) {
      // 当前页在后4页，显示后5页
      pages.push(total - 4, total - 3, total - 2, total - 1, total)
    } else {
      // 当前页在中间，显示当前页前后各2页
      pages.push(current - 2, current - 1, current, current + 1, current + 2)
    }
  }

  return pages
})

// 处理页码改变
function handlePageChange(page: number) {
  if (page >= 1 && page <= props.totalPages && page !== props.currentPage) {
    emit('page-change', page)
  }
}
</script>