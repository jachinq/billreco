<template>
  <div class="w-full flex flex-col gap-4">
    <!-- 页面标题 -->
    <div class="w-full flex items-center gap-2 justify-between max-w-6xl mx-auto bg-background px-2 pt-12 sm:p-6">
      <div class="flex items-center gap-2">
        <button @click="handleBack" class="p-2 rounded-lg bg-primary transition-colors">
          <svg class="w-5 h-5 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 class="text-md sm:text-lg font-bold text-text-primary">新增账单</h1>
          <p class="text-xs sm:text-sm text-text-secondary">记录一笔新的收入、支出或转账</p>
        </div>
      </div>
      <BaseButton size="sm" @click="useTemplate = true">
        模板
      </BaseButton>
    </div>

    <div class="max-w-6xl sm:mx-auto bg-background p-0 sm:p-6">
      <!-- 表单区域 -->
      <div class="bg-card-primary rounded-lg shadow-sm border border-card-secondary py-6 px-4">
        <BillForm :loading="loading" :error="error" @submit="handleSubmit" @cancel="handleCancel" :use-template="useTemplate"
          @close-template="() => useTemplate = false" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBillStore } from '@/stores/bill'
import { useAccountStore } from '@/stores/account'
import { useStatisticsStore } from '@/stores/statistics'
import type { BillFormType } from '@/types'
import BillForm from '@/components/BillForm.vue'
import BaseButton from '@/components/BaseButton.vue'

const router = useRouter()
const billStore = useBillStore()
const accountStore = useAccountStore()
const statisticsStore = useStatisticsStore()
const useTemplate = ref(false)

const loading = ref(false)
const error = ref('')

// 处理表单提交
async function handleSubmit(form: BillFormType) {
  loading.value = true
  try {
    await billStore.createBill(form)

    // 刷新相关数据
    await Promise.all([
      billStore.fetchRecentBills(),
      accountStore.fetchTotalAssets(),
      statisticsStore.fetchOverviewStats()
    ])

    // 返回上一页或首页
    handleBack()
  } catch (e) {
    console.error('创建账单失败:', e)
    error.value = e as any
  } finally {
    loading.value = false
  }
}

// 处理取消
function handleCancel() {
  handleBack()
}

// 返回上一页
function handleBack() {
  // 如果有历史记录且不是登录页，则返回上一页
  if (window.history.length > 1 && !document.referrer.includes('/login')) {
    router.back()
  } else {
    // 否则跳转到首页
    router.push('/')
  }
}
</script>