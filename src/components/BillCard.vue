<template>
  <div 
    class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
    @click="$emit('click', bill)"
  >
    <div class="flex items-center justify-between">
      <!-- 左侧信息 -->
      <div class="flex items-center space-x-3">
        <!-- 分类图标 -->
        <div 
          v-if="bill.category"
          class="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg"
          :style="{ backgroundColor: bill.category.color }"
        >
          {{ bill.category.icon }}
        </div>
        <div v-else class="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        </div>

        <!-- 账单信息 -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center space-x-2">
            <h3 class="text-sm font-medium text-gray-900 truncate">
              {{ bill.category?.name || getBillTypeName(bill.type) }}
            </h3>
            <span 
              :class="[
                'px-2 py-0.5 text-xs rounded-full',
                typeColorClass
              ]"
            >
              {{ getBillTypeName(bill.type) }}
            </span>
          </div>
          
          <div class="mt-1 flex items-center space-x-2 text-xs text-gray-500">
            <!-- 账户信息 -->
            <span v-if="bill.account">{{ bill.account.name }}</span>
            
            <!-- 转账目标账户 -->
            <template v-if="bill.type === 'transfer' && bill.targetAccount">
              <span>→</span>
              <span>{{ bill.targetAccount.name }}</span>
            </template>
            
            <!-- 时间 -->
            <span>•</span>
            <span>{{ getRelativeTime(bill.date) }}</span>
          </div>
          
          <!-- 备注 -->
          <p v-if="bill.description" class="mt-1 text-xs text-gray-500 truncate">
            {{ bill.description }}
          </p>
        </div>
      </div>

      <!-- 右侧金额 -->
      <div class="text-right">
        <div 
          :class="[
            'text-lg font-semibold',
            amountColorClass
          ]"
        >
          {{ formatAmount(bill.amount) }}
        </div>
        <div class="text-xs text-gray-500">
          {{ formatDate(bill.date, 'MM-DD') }}
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div v-if="showActions" class="mt-3 flex justify-end space-x-2">
      <button
        class="text-blue-600 hover:text-blue-800 text-sm"
        @click.stop="$emit('edit', bill)"
      >
        编辑
      </button>
      <button
        class="text-red-600 hover:text-red-800 text-sm"
        @click.stop="$emit('delete', bill)"
      >
        删除
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Bill } from '@/types'
import { formatAmount, formatDate, getRelativeTime, getBillTypeName } from '@/utils'

interface Props {
  bill: Bill
  showActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showActions: false
})

const emit = defineEmits<{
  click: [bill: Bill]
  edit: [bill: Bill]
  delete: [bill: Bill]
}>()

const typeColorClass = computed(() => {
  switch (props.bill.type) {
    case 'expense':
      return 'bg-red-100 text-red-800'
    case 'income':
      return 'bg-green-100 text-green-800'
    case 'transfer':
      return 'bg-blue-100 text-blue-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
})

const amountColorClass = computed(() => {
  switch (props.bill.type) {
    case 'expense':
      return 'text-red-600'
    case 'income':
      return 'text-green-600'
    case 'transfer':
      return 'text-blue-600'
    default:
      return 'text-gray-600'
  }
})
</script>