<template>
  <div 
    class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
    @click="$emit('click', account)"
  >
    <div class="flex items-center justify-between">
      <!-- 左侧信息 -->
      <div class="flex items-center space-x-3">
        <!-- 账户图标 -->
        <div 
          class="w-12 h-12 rounded-full flex items-center justify-center text-white"
          :style="{ backgroundColor: account.color }"
        >
          <component :is="accountIcon" class="w-6 h-6" />
        </div>

        <!-- 账户信息 -->
        <div>
          <h3 class="text-lg font-semibold text-gray-900">{{ account.name }}</h3>
          <p class="text-sm text-gray-500">{{ getAccountTypeName(account.account_type) }}</p>
          <p v-if="account.description" class="text-xs text-gray-400 mt-1">
            {{ account.description }}
          </p>
        </div>
      </div>

      <!-- 余额 -->
      <div class="text-right">
        <div class="text-xl font-bold text-gray-900">
          {{ formatAmount(account.balance) }}
        </div>
        <div class="text-xs text-gray-500">
          余额
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div v-if="showActions" class="mt-4 flex justify-end space-x-2">
      <button
        class="text-blue-600 hover:text-blue-800 text-sm"
        @click.stop="$emit('edit', account)"
      >
        编辑
      </button>
      <button
        class="text-red-600 hover:text-red-800 text-sm"
        @click.stop="$emit('delete', account)"
      >
        删除
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Account } from '@/types'
import { formatAmount, getAccountTypeName } from '@/utils'

interface Props {
  account: Account
  showActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showActions: false
})

const emit = defineEmits<{
  click: [account: Account]
  edit: [account: Account]
  delete: [account: Account]
}>()

// 根据账户类型返回对应的图标组件
const accountIcon = computed(() => {
  // 这里使用内联SVG，实际项目中可以使用图标库
  switch (props.account.account_type) {
    case 'bank':
      return 'svg' // 银行图标
    case 'cash':
      return 'svg' // 现金图标
    case 'credit':
      return 'svg' // 信用卡图标
    case 'alipay':
      return 'svg' // 支付宝图标
    case 'wechat':
      return 'svg' // 微信图标
    default:
      return 'svg' // 默认图标
  }
})
</script>
