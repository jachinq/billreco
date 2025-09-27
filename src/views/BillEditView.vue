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
        <div class="text-md sm:text-lg font-bold text-text-primary">
          <span>编辑</span> 
          <span v-if="bill">{{ type.icon }}</span>
          <span v-if="bill" :class="getBillTypeColor(bill.bill_type)">{{ getBillTypeName(bill.bill_type) }}</span>
          <span>账单</span>
        </div>
      </div>
    </div>

    <!-- 主要区域 -->
    <div class="flex flex-col justify-center items-center w-full">
      <div class="min-w-full sm:min-w-3xl p-0 sm:px-6">
        <!-- 加载状态 -->
        <div v-if="pageLoading" class="flex justify-center py-12">
          <LoadingSpinner text="加载账单数据..." />
        </div>

        <!-- 账单不存在 -->
        <div v-else-if="!bill" class="bg-primary rounded-lg shadow-sm border border-secondary p-6">
          <div class="text-center py-12">
            <div class="text-text-secondary mb-4">
              <svg class="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p class="text-text-secondary mb-4">账单不存在或已被删除</p>
            <BaseButton @click="handleBack">返回</BaseButton>
          </div>
        </div>

        <!-- 表单区域 -->
        <template v-else>
          <BillForm :bill="bill" :loading="loading" :error="error" @submit="handleSubmit" @cancel="handleCancel" />
        </template>
      </div>
    </div>
  </div>



</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBillStore } from '@/stores/bill'
import { useAccountStore } from '@/stores/account'
import { useStatisticsStore } from '@/stores/statistics'
import type { Bill, BillFormType } from '@/types'
import BillForm from '@/components/BillForm.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseButton from '@/components/BaseButton.vue'
import { getBillTypeColor, getBillTypeName } from '@/utils'
import { BILL_TYPES } from '@/utils/constants'
import { useCategoryStore } from '@/stores'

const router = useRouter()
const route = useRoute()
const billStore = useBillStore()
const accountStore = useAccountStore()
const categoryStore = useCategoryStore()
const statisticsStore = useStatisticsStore()

const bill = ref<Bill | null>(null)
const loading = ref(false)
const error = ref('')
const pageLoading = ref(true)
const billTypes = BILL_TYPES

// 获取账单ID
const billId = route.params.id as string

const type = computed(() => billTypes.find(item => item.value === bill.value?.bill_type) || billTypes[0])

// 处理表单提交
async function handleSubmit(form: BillFormType) {
  if (!bill.value) return

  loading.value = true
  try {
    await billStore.updateBill(bill.value.id, form)

    // 刷新相关数据
    await Promise.all([
      billStore.searchBills(),
      accountStore.fetchTotalAssets(),
      statisticsStore.fetchOverviewStats()
    ])

    // 返回上一页
    handleBack()
  } catch (e) {
    console.error('更新账单失败:', e)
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
    // 否则跳转到账单列表页
    router.push('/bills')
  }
}

// 获取账单详情
async function fetchBillDetail() {
  try {
    pageLoading.value = true
    bill.value = await billStore.fetchBillById(billId)
  } catch (error) {
    console.error('获取账单详情失败:', error)
    bill.value = null
  } finally {
    pageLoading.value = false
  }
}

onMounted(async() => {
  if (billId) {
    // 编辑的时候，需要先获取旧账单数据、账户和分类数据
    await Promise.all([
      fetchBillDetail(),
      accountStore.fetchAccounts(),
      categoryStore.fetchCategories()
    ])
  } else {
    // 没有账单ID，返回账单列表
    router.push('/bills')
  }
})
</script>