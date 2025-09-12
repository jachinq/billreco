<template>
  <div class="bg-card-primary border-card-secondary rounded-lg p-4 cursor-pointer hover:animate-card-hover"
    @click="$emit('click', bill)">
    <div class="flex items-center justify-between">
      <!-- 左侧信息 -->
      <div class="flex items-center space-x-3">
        <!-- 分类图标 -->
        <CategoryIcon :category="bill.category" />

        <!-- 账单信息 -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center space-x-2">
            <h3 class="text-sm font-medium text-text-primary truncate">
              {{ bill.category?.name || getBillTypeName(bill.bill_type) }}
            </h3>
            <span :class="[
              'px-2 py-0.5 text-xs rounded-full',
              typeColorClass
            ]">
              {{ getBillTypeName(bill.bill_type) }}
            </span>
          </div>

          <div class="mt-1 flex items-center space-x-2 text-xs text-text-muted">
            <!-- 账户信息 -->
            <span v-if="bill.account">{{ bill.account.name }}</span>

            <!-- 转账目标账户 -->
            <template v-if="bill.bill_type === 'transfer' && bill.target_account">
              <span>→</span>
              <span>{{ bill.target_account.name }}</span>
            </template>

            <!-- 时间 -->
            <span>•</span>
            <span>{{ getRelativeTime(bill.date) }}</span>
          </div>

          <!-- 备注 -->
          <p v-if="bill.description" class="mt-1 text-xs text-text-muted truncate">
            {{ bill.description }}
          </p>
        </div>
      </div>

      <!-- 右侧金额 -->
      <div class="text-right">
        <div :class="[
          'text-lg font-semibold',
          amountColorClass
        ]">
          {{ formatAmount(bill.amount) }}
        </div>
        <div class="text-xs text-text-muted">
          {{ formatDate(bill.date, 'MM-DD') }}
        </div>

        <!-- 操作按钮 -->
        <div v-if="showActions" class="flex justify-end space-x-2">
          <button class="text-info-text hover:text-info-hover text-sm" @click.stop="$emit('edit', bill)">
            编辑
          </button>
          <button class="text-error-text hover:text-error-hover text-sm" @click.stop="$emit('delete', bill)">
            删除
          </button>
        </div>
      </div>
    </div>


  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Bill } from '@/types'
import { formatAmount, formatDate, getRelativeTime, getBillTypeName } from '@/utils'
import CategoryIcon from './CategoryIcon.vue'

interface Props {
  bill: Bill
  showActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showActions: false
})

defineEmits<{
  click: [bill: Bill]
  edit: [bill: Bill]
  delete: [bill: Bill]
}>()

const typeColorClass = computed(() => {
  switch (props.bill.bill_type) {
    case 'expense':
      return 'bg-error-bg text-error-text'
    case 'income':
      return 'bg-success-bg text-success-text'
    case 'transfer':
      return 'bg-info-bg text-info-text'
    default:
      return 'bg-gray-100 text-gray-800'
  }
})

const amountColorClass = computed(() => {
  switch (props.bill.bill_type) {
    case 'expense':
      return 'text-error-text'
    case 'income':
      return 'text-success-text'
    case 'transfer':
      return 'text-info-text'
    default:
      return 'text-gray-600'
  }
})
</script>