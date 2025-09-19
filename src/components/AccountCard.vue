<template>
  <div class="card px-4 py-2 sm:p-4  cursor-pointer hover:animate-card-hover" @click="$emit('click', account)">
    <div class="flex items-center justify-between">
      <!-- 左侧信息 -->
      <div class="flex items-center space-x-3">
        <!-- 账户图标 -->
        <div class="w-12 h-12 rounded-full flex items-center justify-center text-text-primary"
          :style="{ backgroundColor: account.color }">
          <component :is="iconMap[account.account_type as IconType]" class="w-8 h-8 fill-text-secondary" />
        </div>

        <!-- 账户信息 -->
        <div>
          <h3 class="text-md sm:text-lg font-semibold text-text-primary">{{ account.name }}</h3>
          <p class="text-xs sm:text-sm text-text-muted">{{ getAccountTypeName(account.account_type) }}</p>
          <p v-if="account.description" class="text-xs text-text-muted mt-1">
            {{ account.description }}
          </p>
        </div>
      </div>

      <!-- 余额 -->
      <div class="text-right">
        <div class="text-lg sm:text-xl font-bold text-text-primary">
          {{ formatAmount(account.balance) }}
        </div>
        <div class="text-xs sm:text-sm text-text-muted">
          余额
        </div>

        <!-- 操作按钮 -->
        <div v-if="showActions" class="flex justify-end space-x-2">
          <button class="text-blue-600 hover:text-blue-800 text-sm" @click.stop="$emit('edit', account)">
            编辑
          </button>
          <button class="text-error-text hover:text-red-800 text-sm" @click.stop="$emit('delete', account)">
            删除
          </button>
        </div>
      </div>
    </div>


  </div>
</template>

<script setup lang="ts">
import type { Account } from '@/types'
import { formatAmount, getAccountTypeName } from '@/utils'
import { iconMap, IconType } from './icon'

interface Props {
  account: Account
  showActions?: boolean
}

withDefaults(defineProps<Props>(), {
  showActions: false
})

defineEmits<{
  click: [account: Account]
  edit: [account: Account]
  delete: [account: Account]
}>()

</script>
