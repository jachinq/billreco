<template>
  <div class="min-h-screen bg-background">

    <!-- 页面头部 -->
    <div class="bg-primary shadow-sm border-b border-secondary pt-6 sm:p-0">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <button @click="$router.back()" class="p-2 rounded-lg hover:bg-muted transition-colors">
            <component :is="iconMap.arrowLeft" class="w-6 h-6" />
          </button>
          <!-- 搜索和筛选条件 -->
          <div class="flex items-center gap-2 sm:gap-4 w-full">
            <!-- 搜索输入框 -->
            <div class="flex-4">
              <BaseInput v-model="searchForm.keyword" placeholder="搜索备注、分类..." @keyup.enter="handleSearch" />
            </div>

            <div class="text-right">
              <BaseButton size="sm" @click="showMoreConditionModal = true">更多</BaseButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-6xl sm:mx-auto p-2 sm:p-6 bg-background space-y-2 sm:space-y-6">
      <!-- 搜索结果统计 -->
      <div v-if="searchStats" class="bg-primary rounded-lg shadow-sm border border-secondary p-4 sm:p-6 flex flex-col gap-2">
        <div class="grid items-center gap-2">
          <div class="text-sm">
            共找到 <span class="font-semibold">{{ searchStats.total }}</span> 条账单
          </div>
          <div class="grid grid-cols-3 text-center gap-2">
            <div class="grid p-4 bg-card-primary rounded-lg text-sm text-error-text">
              <span>支出 </span>
              <span class="font-semibold">{{ formatAmount(searchStats.total_expense) }}</span>
            </div>
            <div class="grid p-4 bg-card-primary rounded-lg text-sm text-success-text">
              <span>收入</span>
              <span class="font-semibold">{{ formatAmount(searchStats.total_income) }}</span>
            </div>
            <div class="grid p-4 bg-card-primary rounded-lg text-sm text-info-text">
              <span>结余</span>
              <span class="font-semibold">{{ formatAmount(searchStats.total_income - searchStats.total_expense)
                }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 更多筛选条件 -->
      <BaseModal v-model="showMoreConditionModal" title="更多筛选条件" size="xl">
        <div class="grid sm:grid-cols-2 gap-4">

          <!-- 账单类型 -->
          <div class="col-span-2">
            <label class="block text-sm font-medium text-text-muted mb-2">账单类型</label>
            <!-- <BaseSelect v-model="searchForm.bill_type" :options="billTypeOptions" placeholder="全部类型" /> -->
            <BaseRadioGroup v-model="searchForm.bill_type" :options="billTypeOptions" variant="card" size="sm"
              layout="horizontal" />
          </div>

          <!-- 分类筛选 -->
          <div>
            <label class="block text-sm font-medium text-text-muted mb-2">分类</label>
            <BaseSelect v-model="searchForm.categoryId" :options="categoryOptions" placeholder="全部分类" />
          </div>

          <!-- 账户筛选 -->
          <div>
            <label class="block text-sm font-medium text-text-muted mb-2">账户</label>
            <BaseSelect v-model="searchForm.accountId" :options="accountOptions" placeholder="全部账户" />
          </div>

          <!-- 日期范围筛选 -->
          <div class="col-span-2">
            <BaseRadioGroup label="日期范围" v-model="searchForm.date_range" :options="dateRangeOptions" variant="card"
              layout="horizontal" size="sm" />
          </div>

          <template v-if="searchForm.date_range === 0">
            <!-- 开始日期 -->
            <div>
              <DatePicker v-model="searchForm.startDate" type="date" placeholder="选择开始日期" label="开始日期" required
                :clearable="false" :enable-time="true" />
            </div>

            <!-- 结束日期 -->
            <div>
              <DatePicker v-model="searchForm.endDate" type="date" placeholder="选择开始日期" label="结束日期" required
                :clearable="false" :enable-time="true" />
            </div>
          </template>

          <!-- 操作按钮 -->
          <div class="flex items-end space-x-2">
            <BaseButton type="primary" @click="handleSearch">
              搜索
            </BaseButton>
            <BaseButton type="secondary" @click="handleReset">
              重置
            </BaseButton>
          </div>
        </div>
      </BaseModal>

      <!-- 账单列表 -->
      <div class="bg-primary rounded-lg shadow-sm border border-secondary">
        <div class="p-4 sm:p-6 border-b border-muted">
          <div class="flex items-center justify-between">
            <h2 class="text-md sm:text-lg font-semibold text-text-secodary">账单列表</h2>
            <div class="flex items-center space-x-2">
              <span class="text-sm text-text-muted">
                每页显示
              </span>
              <BaseSelect v-model="pageSize" :options="pageSizeOptions" @change="handlePageSizeChange" />
              <span class="text-sm text-text-muted">条</span>
            </div>
          </div>
        </div>

        <div class="sm:p-6">
          <LoadingSpinner v-if="loading" text="加载中..." />

          <div v-else-if="bills.length === 0" class="text-center py-12">
            <div class="text-gray-400 mb-4">
              <svg class="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p class="text-text-muted mb-4">没有找到符合条件的账单</p>
          </div>

          <div v-else>
            <BillCard v-for="bill in bills" :key="bill.id" :bill="bill" :show-actions="true" @click="handleBillClick"
              @edit="handleEditBill" @delete="handleDeleteBill" />
          </div>
        </div>

        <!-- 分页 -->
        <BasePagination :current-page="pagination.page" :page-size="pagination.pageSize" :total="pagination.total"
          :total-pages="pagination.totalPages" @page-change="handlePageChange" />
      </div>
    </div>

    <!-- 账单详情模态框 -->
    <BaseModal v-model="showBillDetailModal" title="账单详情" size="md">
      <div v-if="selectedBill" class="space-y-4">
        <div class="text-center">
          <div :class="[
            'text-3xl font-bold',
            selectedBill.bill_type === 'expense'
              ? 'text-error-text'
              : selectedBill.bill_type === 'income'
                ? 'text-green-600'
                : 'text-blue-600'
          ]">
            {{ formatAmount(selectedBill.amount) }}
          </div>
          <div class="text-sm text-text-muted mt-1">
            {{ formatDate(selectedBill.date, 'YYYY年MM月DD日') }}
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-text-muted">类型</span>
            <span class="font-medium">{{ getBillTypeName(selectedBill.bill_type) }}</span>
          </div>
          <div v-if="selectedBill.category" class="flex justify-between">
            <span class="text-text-muted">分类</span>
            <span class="font-medium">{{ selectedBill.category.name }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-text-muted">账户</span>
            <span class="font-medium">{{ selectedBill.account?.name }}</span>
          </div>
          <div v-if="selectedBill.target_account" class="flex justify-between">
            <span class="text-text-muted">转入账户</span>
            <span class="font-medium">{{ selectedBill.target_account.name }}</span>
          </div>
          <div v-if="selectedBill.description" class="flex justify-between">
            <span class="text-text-muted">备注</span>
            <span class="font-medium">{{ selectedBill.description }}</span>
          </div>
        </div>

        <div class="flex justify-end space-x-3 pt-4 border-t">
          <BaseButton type="secondary" @click="showBillDetailModal = false">
            关闭
          </BaseButton>
          <BaseButton type="primary" @click="handleEditFromDetail">
            编辑
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBillStore } from '@/stores/bill'
import { useCategoryStore } from '@/stores/category'
import { useAccountStore } from '@/stores/account'
import type { Bill, BillQueryParams } from '@/types'
import { formatAmount, formatDate, getBillTypeName } from '@/utils'

import BillCard from '@/components/BillCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import BaseModal from '@/components/BaseModal.vue'
import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BaseSelect from '@/components/BaseSelect.vue'
import BaseRadioGroup from '@/components/BaseRadioGroup.vue'
import BasePagination from '@/components/BasePagination.vue'
import { $confirm } from '@/utils/confirm'
import { iconMap } from '@/components/icon'
import DatePicker from '@/components/DatePicker.vue'

const router = useRouter()
const route = useRoute()
const billStore = useBillStore()
const categoryStore = useCategoryStore()
const accountStore = useAccountStore()

// 搜索表单
const searchForm = ref<BillQueryParams>({
  page: 1,
  pageSize: 20,
  keyword: '',
  bill_type: undefined,
  categoryId: '',
  accountId: '',
  startDate: '',
  endDate: '',
  date_range: 0,
})
const loading = ref(false);

// 分页
const pageSize = ref(20)
const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0
})

// 模态框状态
const showMoreConditionModal = ref(false)
const showBillDetailModal = ref(false)

// 加载状态
const deleteLoading = ref(false)

// 选中的账单
const selectedBill = ref<Bill | null>(null)

// 搜索结果统计
const searchStats = ref<{
  total: number
  total_expense: number
  total_income: number
} | null>(null)

const bills = ref<Bill[]>([])

// 账单类型选项
const billTypeOptions = [
  { value: '', label: '全部' },
  { value: 'expense', label: '支出' },
  { value: 'income', label: '收入' },
  { value: 'transfer', label: '转账' }
]

// 日期范围选项
const dateRangeOptions = [
  { value: 0, label: '自定义' },
  { value: 1, label: '本周' },
  { value: 2, label: '本月' },
  { value: 3, label: '今年' },
  { value: 4, label: '上周' },
  { value: 5, label: '上月' },
  { value: 6, label: '去年' },
  { value: 7, label: '近7天' },
  { value: 8, label: '近14天' },
  { value: 9, label: '近30天' }
]

// 分页大小选项
const pageSizeOptions = [
  // { value: '1', label: '1' },
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
  { value: '100', label: '100' }
]

// 分类选项
const categoryOptions = computed(() => {
  const options = [{ value: '', label: '全部分类' }]
  categoryStore.categories.forEach(category => {
    options.push({
      value: category.id,
      label: category.name
    })
  })
  return options
})

// 账户选项
const accountOptions = computed(() => {
  const options = [{ value: '', label: '全部账户' }]
  accountStore.accounts.forEach(account => {
    options.push({
      value: account.id,
      label: account.name
    })
  })
  return options
})

// 可见的分页页码逻辑已移至BasePagination组件

// 搜索账单
async function handleSearch() {
  const params: BillQueryParams = {
    page: searchForm.value.page || 1,
    pageSize: searchForm.value.pageSize,
  }

  // 只添加非空的查询参数
  if (searchForm.value.keyword?.trim()) {
    params.keyword = searchForm.value.keyword.trim()
  }
  if (searchForm.value.bill_type) {
    params.bill_type = searchForm.value.bill_type
  }
  if (searchForm.value.categoryId) {
    params.categoryId = searchForm.value.categoryId
  }
  if (searchForm.value.accountId) {
    params.accountId = searchForm.value.accountId
  }
  if (searchForm.value.startDate) {
    params.startDate = searchForm.value.startDate
  }
  if (searchForm.value.endDate) {
    params.endDate = searchForm.value.endDate
  }
  if (searchForm.value.date_range) {
    params.date_range = searchForm.value.date_range
  }

  console.log('搜索参数:', params, searchForm.value)

  try {
    loading.value = true;
    // 使用搜索API
    const result = await billStore.searchBills(params.keyword || '', params)
    searchStats.value = result.stats
    bills.value = result.bills
    pagination.value = {
      total: result.stats.total,
      totalPages: Math.ceil(result.stats.total / params.pageSize),
      page: params.page,
      pageSize: params.pageSize
    }
    // if (params.keyword) {
    // } else {
    //   // 使用普通查询API
    //   await billStore.fetchBills(params)
    //   searchStats.value = null
    // }
  } catch (error) {
    console.error('搜索账单失败:', error)
  } finally {
    loading.value = false;
    showMoreConditionModal.value = false
  }

}

// 重置搜索条件
function handleReset() {
  searchForm.value = {
    page: 1,
    pageSize: pageSize.value,
    keyword: '',
    bill_type: undefined,
    categoryId: '',
    accountId: '',
    startDate: '',
    endDate: ''
  }
  searchStats.value = null
  handleSearch()
}

// 分页改变
function handlePageChange(page: number) {
  searchForm.value.page = page
  handleSearch()
}

// 分页大小改变
function handlePageSizeChange() {
  searchForm.value.pageSize = Number(pageSize.value)
  searchForm.value.page = 1
  handleSearch()
}

// 处理账单点击
function handleBillClick(bill: Bill) {
  selectedBill.value = bill
  showBillDetailModal.value = true
}

// 编辑账单
function handleEditBill(bill: Bill) {
  router.push(`/bills/edit/${bill.id}`)
}

// 从详情页编辑
function handleEditFromDetail() {
  if (selectedBill.value) {
    router.push(`/bills/edit/${selectedBill.value.id}`)
    showBillDetailModal.value = false
  }
}

// 删除账单
async function handleDeleteBill(bill: Bill) {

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
    await billStore.deleteBill(bill.id)
    // 重新搜索
    await handleSearch()
  } catch (error) {
    console.error('删除账单失败:', error)
  } finally {
    deleteLoading.value = false
  }
}

// 监听分页大小变化
watch(pageSize, (newSize) => {
  searchForm.value.pageSize = Number(newSize)
})

// 初始化查询参数
function initializeFromQuery() {
  const { categoryId, accountId, bill_type, keyword } = route.query

  if (categoryId && typeof categoryId === 'string') {
    searchForm.value.categoryId = categoryId
  }

  if (accountId && typeof accountId === 'string') {
    searchForm.value.accountId = accountId
  }

  if (bill_type && typeof bill_type === 'string') {
    searchForm.value.bill_type = bill_type as any
  }

  if (keyword && typeof keyword === 'string') {
    searchForm.value.keyword = keyword
  }
}

// 页面初始化
onMounted(async () => {
  try {
    categoryStore.fetchCategories()
    accountStore.fetchAccounts()

    // 从URL查询参数初始化搜索条件
    initializeFromQuery()

    // 执行搜索
    await handleSearch()
  } catch (error) {
    console.error('初始化数据失败:', error)
  }
})
</script>