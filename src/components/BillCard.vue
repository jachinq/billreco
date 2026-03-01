<template>
  <div class="p-4 cursor-pointer bg-card-primary hover:bg-card-secondary select-none" @click="handleClick">
    <div class="flex items-center justify-between">
      <!-- 左侧信息 -->
      <div class="flex items-center space-x-3 flex-1 min-w-0">
        <!-- 分类图标 -->
        <CategoryIcon :category="bill.category" />

        <!-- 账单信息 -->
        <div class="flex-1 min-w-0 max-w-[60%]">
          <div class="flex items-center space-x-2">
            <h3 class="text-base sm:text-lg font-medium text-text-primary truncate">
              {{ bill.category?.name || getBillTypeName(bill.bill_type) }}
            </h3>
          </div>

          <!-- 备注 -->
          <p v-if="bill.description" class="mt-1 text-xs sm:text-sm text-text-muted line-clamp-2">
            {{ bill.description }}
          </p>
        </div>
      </div>

      <!-- 右侧金额 -->
      <div class="text-right flex flex-col items-end shrink-0">

        <div :class="['text-sm sm:text-lg font-semibold flex gap-1 items-center', amountColorClass]">
          <span class="text-xs text-text-muted">{{ getBillTypeName(bill.bill_type) }}</span>
          <span>{{ formatAmount(bill.amount) }}</span>
        </div>

        <span v-if="showDate" class="text-xs text-text-muted">{{ getRelativeTime(bill.date) }}</span>


        <!-- 账户信息 -->
        <div class="mt-1 flex items-center space-x-2 text-xs text-text-muted">
          <span v-if="bill.account">{{ bill.account.name }}</span>

          <!-- 转账目标账户 -->
          <template v-if="bill.bill_type === 'transfer' && bill.target_account">
            <span>→</span>
            <span>{{ bill.target_account.name }}</span>
          </template>
        </div>
      </div>
    </div>


  </div>

  <!-- 账单详情模态框 -->
  <template v-if="clickDetail">
    <BaseModal v-model="showBillDetailModal" title="账单详情" size="md">
      <div v-if="bill" class="space-y-4">
        <div class="text-center">
          <div :class="[
            'text-3xl font-bold',
            bill.bill_type === 'expense'
              ? 'text-error-text'
              : bill.bill_type === 'income'
                ? 'text-success-text'
                : 'text-info-text'
          ]">
            {{ formatAmount(bill.amount) }}
          </div>
          <div class="text-sm text-text-secondary mt-1 flex justify-center flex-col">
            <span>{{ formatDate(bill.date, 'YYYY-MM-DD') }}</span>
            <span v-if="formatDate(bill.date, 'HH:mm:ss') !== '00:00:00'">{{ formatDate(bill.date,
              'HH:mm:ss') }}</span>
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-text-muted">类型</span>
            <span class="font-medium">{{ getBillTypeName(bill.bill_type) }}</span>
          </div>
          <div v-if="bill.category" class="flex justify-between">
            <span class="text-text-muted">分类</span>
            <span class="font-medium">{{ bill.category.name }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-text-muted">账户</span>
            <span class="font-medium">{{ bill.account?.name }}</span>
          </div>
          <div v-if="bill.target_account" class="flex justify-between">
            <span class="text-text-muted">转入账户</span>
            <span class="font-medium">{{ bill.target_account.name }}</span>
          </div>
          <div v-if="bill.description" class="flex justify-between">
            <span class="text-text-muted">备注</span>
            <span class="font-medium">{{ bill.description }}</span>
          </div>
        </div>

        <div class="flex justify-end space-x-3 pt-4 border-t">
          <BaseButton type="secondary" @click="showBillDetailModal = false">
            关闭
          </BaseButton>
          <BaseButton type="danger" @click="handleDeleteBill">
            删除
          </BaseButton>
          <BaseButton type="primary" @click="handleEditBill">
            编辑
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Bill } from '@/types'
import { formatAmount, getRelativeTime, getBillTypeName, formatDate } from '@/utils'
import CategoryIcon from './CategoryIcon.vue'

import { useRouter } from 'vue-router'
import { ref } from 'vue'
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'
import { $confirm } from '@/utils/confirm'
import { useBillStore } from '@/stores'

const router = useRouter()
const billStore = useBillStore()

interface Props {
  bill: Bill
  clickDetail?: boolean
  showDate?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  clickDetail: true,
  showDate: true
})

const emit = defineEmits<{
  click: [bill: Bill]
  edit: [bill: Bill]
  delete: [bill: Bill]
}>()

// 加载状态
const deleteLoading = ref(false)
const showBillDetailModal = ref(false)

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

function handleClick(e: MouseEvent) {
  e.stopPropagation()
  emit('click', props.bill)
  if (props.clickDetail) {
    showBillDetailModal.value = true
  }
}

// 编辑账单
function handleEditBill() {
  router.push(`/bills/edit/${props.bill.id}`)
}

// 删除账单
async function handleDeleteBill() {

  const confirmText = "确定要删除这条账单吗？此操作不可恢复。"

  const confirmed = await $confirm({
    title: '删除分类',
    message: confirmText,
    type: 'danger',
    confirmText: '删除',
    cancelText: '取消'
  })

  if (!confirmed) {
    return
  }

  // 确认删除
  deleteLoading.value = true
  try {
    await billStore.deleteBill(props.bill.id)
    emit('delete', props.bill)
  } catch (error) {
    console.error('删除账单失败:', error)
  } finally {
    deleteLoading.value = false
  }
}
</script>