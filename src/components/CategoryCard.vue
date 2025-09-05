<template>
  <div 
    class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
    @click="$emit('click', category)"
  >
    <div class="flex items-center justify-between">
      <!-- 左侧信息 -->
      <div class="flex items-center space-x-3">
        <!-- 分类图标 -->
        <div 
          class="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg"
          :style="{ backgroundColor: category.color }"
        >
          {{ category.icon }}
        </div>

        <!-- 分类信息 -->
        <div>
          <h3 class="text-base font-medium text-gray-900">{{ category.name }}</h3>
          <div class="flex items-center space-x-2 mt-1">
            <span 
              :class="[
                'px-2 py-0.5 text-xs rounded-full',
                category.type === 'expense' 
                  ? 'bg-red-100 text-red-800' 
                  : 'bg-green-100 text-green-800'
              ]"
            >
              {{ category.type === 'expense' ? '支出' : '收入' }}
            </span>
            <span v-if="category.parentId" class="text-xs text-gray-500">
              子分类
            </span>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div v-if="stats" class="text-right">
        <div class="text-lg font-semibold text-gray-900">
          {{ formatAmount(stats.amount) }}
        </div>
        <div class="text-xs text-gray-500">
          {{ stats.percentage }}%
        </div>
      </div>
    </div>

    <!-- 子分类 -->
    <div v-if="category.children && category.children.length > 0" class="mt-3">
      <div class="text-xs text-gray-500 mb-2">子分类 ({{ category.children.length }})</div>
      <div class="flex flex-wrap gap-1">
        <span
          v-for="child in category.children"
          :key="child.id"
          class="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
        >
          <span class="mr-1">{{ child.icon }}</span>
          {{ child.name }}
        </span>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div v-if="showActions" class="mt-4 flex justify-end space-x-2">
      <button
        class="text-blue-600 hover:text-blue-800 text-sm"
        @click.stop="$emit('edit', category)"
      >
        编辑
      </button>
      <button
        class="text-red-600 hover:text-red-800 text-sm"
        @click.stop="$emit('delete', category)"
      >
        删除
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Category, CategoryStats } from '@/types'
import { formatAmount } from '@/utils'

interface Props {
  category: Category
  stats?: CategoryStats
  showActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showActions: false
})

const emit = defineEmits<{
  click: [category: Category]
  edit: [category: Category]
  delete: [category: Category]
}>()
</script>
