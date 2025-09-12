<template>
  <div class="space-y-6">
    <!-- 页面标题 -->
    <div class="flex items-center justify-between gap-2">
      <button @click="$router.back()"
        class="p-2 rounded-lg bg-primary hover:bg-card-secondary transition-colors cursor-pointer">
        <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div class="flex-2">
        <h1 class="text-2xl font-bold text-text-primary">账单查询</h1>
        <p class="text-text-secondary">查看和管理所有账单记录</p>
      </div>
    </div>

    <!-- 搜索和筛选条件 -->
    <div class="bg-primary rounded-lg shadow-sm border border-secondary p-6">
      <div class="flex items-center gap-4 justify-between">
        <!-- 搜索输入框 -->
        <div class="flex-4">
          <BaseInput v-model="searchForm.keyword" placeholder="搜索备注、分类..." @keyup.enter="handleSearch" />
        </div>

        <div class="text-right">
          <BaseButton size="sm" @click="showMoreConditionModal = true">更多</BaseButton>
        </div>
      </div>
    </div>

    <!-- 更多筛选条件 -->
    <BaseModal v-model="showMoreConditionModal" title="更多筛选条件" size="xl">

      <div class="flex flex-col gap-4">
        <!-- 账单类型 -->
        <div class="">
          <label class="block text-sm font-medium text-text-muted mb-2">账单类型</label>
          <!-- <BaseSelect v-model="searchForm.bill_type" :options="billTypeOptions" placeholder="全部类型" /> -->
          <BaseRadioGroup v-model="searchForm.bill_type" :options="billTypeOptions" variant="card" size="sm"
            layout="horizontal" />
        </div>

        <div class="grid sm:grid-cols-2 gap-4">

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
          <BaseRadioGroup label="日期范围" v-model="searchForm.date_range" :options="dateRangeOptions" variant="card"
            layout="horizontal" size="sm" />

          <template v-if="searchForm.date_range === 0">
            <!-- 开始日期 -->
            <div>
              <label class="block text-sm font-medium text-text-muted mb-2">开始日期</label>
              <BaseInput v-model="searchForm.startDate" type="date" placeholder="选择开始日期" />
            </div>

            <!-- 结束日期 -->
            <div>
              <label class="block text-sm font-medium text-text-muted mb-2">结束日期</label>
              <BaseInput v-model="searchForm.endDate" type="date" placeholder="选择结束日期" />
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
      </div>

    </BaseModal>

    <!-- 搜索结果统计 -->
    <div v-if="searchStats" class="bg-primary border border-secondary rounded-lg p-4">
      <div class="flex items-center space-x-6">
        <div class="text-sm text-info-text">
          共找到 <span class="font-semibold">{{ searchStats.total }}</span> 条账单
        </div>
        <div class="text-sm text-error-text">
          支出 <span class="font-semibold">{{ formatAmount(searchStats.total_expense) }}</span>
        </div>
        <div class="text-sm text-success-text">
          收入 <span class="font-semibold">{{ formatAmount(searchStats.total_income) }}</span>
        </div>
        <div class="text-sm text-info-text">
          结余 <span class="font-semibold">{{ formatAmount(searchStats.total_income - searchStats.total_expense) }}</span>
        </div>
      </div>
    </div>

    <!-- 账单列表 -->
    <div class="bg-primary rounded-lg shadow-sm border border-secondary">
      <div class="p-6 border-b border-muted">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-text-secodary">账单列表</h2>
          <div class="flex items-center space-x-2">
            <span class="text-sm text-text-muted">
              每页显示
            </span>
            <BaseSelect v-model="pageSize" :options="pageSizeOptions" @change="handlePageSizeChange" />
            <span class="text-sm text-text-muted">条</span>
          </div>
        </div>
      </div>

      <div class="p-6">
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

        <div v-else class="space-y-3">
          <BillCard v-for="bill in bills" :key="bill.id" :bill="bill" :show-actions="true" @click="handleBillClick"
            @edit="handleEditBill" @delete="handleDeleteBill" />
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="pagination.totalPages > 1" class="border-t border-gray-200 px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="text-sm text-text-muted">
            显示第 {{ (pagination.page - 1) * pagination.pageSize + 1 }} -
            {{ Math.min(pagination.page * pagination.pageSize, pagination.total) }}
            条，共 {{ pagination.total }} 条
          </div>
          <div class="flex items-center space-x-2">
            <BaseButton type="secondary" size="sm" :disabled="pagination.page <= 1"
              @click="handlePageChange(pagination.page - 1)">
              <component :is="iconMap.arrowLeft" class="w-4 h-4" />
            </BaseButton>

            <div class="flex items-center space-x-1">
              <button v-for="page in visiblePages" :key="page" :class="[
                'px-3 py-1 text-sm rounded',
                page === pagination.page
                  ? 'bg-info-bg text-text-muted'
                  : 'text-text-secondary hover:bg-info-hover'
              ]" @click="handlePageChange(page)">
                {{ page }}
              </button>
            </div>

            <BaseButton type="secondary" size="sm" :disabled="pagination.page >= pagination.totalPages"
              @click="handlePageChange(pagination.page + 1)">
              <component :is="iconMap.arrowRight" class="w-4 h-4" />
            </BaseButton>
          </div>
        </div>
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
import { useRouter } from 'vue-router'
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
import { $confirm } from '@/utils/confirm'
import { iconMap } from '@/components/icon'

const router = useRouter()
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
  { value: '1', label: '1' },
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

// 可见的分页页码
const visiblePages = computed(() => {
  const current = pagination.value.page
  const total = pagination.value.totalPages
  const pages: number[] = []

  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    if (current <= 4) {
      pages.push(1, 2, 3, 4, 5)
    } else if (current >= total - 3) {
      pages.push(total - 4, total - 3, total - 2, total - 1, total)
    } else {
      pages.push(current - 2, current - 1, current, current + 1, current + 2)
    }
  }

  return pages
})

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

// 页面初始化
onMounted(async () => {
  try {
    await Promise.all([
      categoryStore.fetchCategories(),
      accountStore.fetchAccounts(),
      handleSearch()
    ])
  } catch (error) {
    console.error('初始化数据失败:', error)
  }
})
</script>