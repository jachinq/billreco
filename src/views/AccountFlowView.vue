<template>
  <div class="min-h-screen bg-background">
    <!-- 页面头部 -->
    <div class="bg-primary shadow-sm border-b border-secondary">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-0">
        <div class="flex items-center justify-between gap-3 h-16">
          <div class="flex items-center gap-3 min-w-0">
            <button
              @click="router.back()"
              class="p-2 rounded-lg hover:bg-muted transition-colors shrink-0"
              aria-label="返回"
            >
              <component :is="iconMap.arrowLeft" class="w-6 h-6" />
            </button>
            <div class="min-w-0">
              <h1 class="text-md sm:text-xl font-semibold text-text-primary truncate">
                账户流水审查
              </h1>
              <p class="text-xs sm:text-sm text-text-secondary truncate">
                {{ selectedAccount ? '单账户视角 · 按操作序号（seq）倒序核对余额链' : '全部账户视角（含已归档） · 按记账顺序倒序' }}
              </p>
            </div>
          </div>

          <div class="text-xs sm:text-sm text-text-muted shrink-0">
            共 <span class="font-semibold text-text-primary">{{ pagination.total }}</span> 条流水
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto p-3 sm:p-6 space-y-4">
      <!-- 单账户概览与流水链校验状态 -->
      <div
        v-if="selectedAccount"
        class="bg-primary rounded-lg shadow-sm border border-secondary p-4 sm:p-5 space-y-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <div
              class="w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0"
              :style="{ backgroundColor: selectedAccount.color || '#3B82F6' }"
            >
              <component
                :is="iconMap[selectedAccount.account_type as IconType] || iconMap.assets"
                class="w-5 h-5"
              />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-lg font-semibold text-text-primary">{{ selectedAccount.name }}</span>
                <span
                  v-if="selectedAccount.archived"
                  class="px-2 py-0.5 rounded text-xs bg-muted text-text-muted"
                >
                  已归档
                </span>
                <span
                  v-if="chainIssues.length === 0"
                  class="px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                >
                  流水链完整
                </span>
                <span
                  v-else
                  class="px-2 py-0.5 rounded text-xs font-medium bg-red-500/15 text-red-600 dark:text-red-400"
                >
                  流水链异常（{{ chainIssues.length }}）
                </span>
              </div>
              <div class="text-xs sm:text-sm text-text-muted">
                {{ getAccountTypeName(selectedAccount.account_type) }}
                <template v-if="selectedAccount.description"> · {{ selectedAccount.description }}</template>
              </div>
            </div>
          </div>

          <div class="text-right">
            <div class="text-xs text-text-muted">账户当前余额</div>
            <div class="text-2xl font-bold text-text-primary tabular-nums">
              {{ formatAmount(selectedAccount.balance) }}
            </div>
          </div>
        </div>

        <!-- 流水链异常明细 -->
        <div
          v-if="chainIssues.length > 0"
          class="rounded-md bg-red-500/10 border border-red-500/30 p-3 text-xs sm:text-sm text-error-text space-y-1"
        >
          <div class="font-medium">检测到流水链不一致：</div>
          <ul class="list-disc list-inside space-y-0.5 font-mono text-xs">
            <li v-for="(issue, idx) in chainIssues" :key="idx">{{ issue }}</li>
          </ul>
        </div>
      </div>

      <!-- 筛选栏 -->
      <div class="bg-primary rounded-lg shadow-sm border border-secondary p-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <BaseSelect
            v-model="filters.accountId"
            label="账户"
            :options="accountOptions"
            size="sm"
            @change="handleAccountFilterChange"
          />
          <BaseSelect
            v-model="filters.flowType"
            label="操作类型"
            :options="flowTypeOptions"
            size="sm"
          />
          <BaseSelect
            v-model="filters.source"
            label="数据来源"
            :options="sourceOptions"
            size="sm"
          />
          <BaseInput
            v-model="filters.billId"
            label="关联账单 ID"
            placeholder="输入账单 ID 追踪关联流水"
            size="sm"
            clearable
            @keyup.enter="handleSearch"
          />
          <DatePicker
            v-model="filters.startDate"
            label="业务开始日期"
            placeholder="选择开始日期"
            size="sm"
            :clearable="true"
            :enable-time="false"
          />
          <DatePicker
            v-model="filters.endDate"
            label="业务结束日期"
            placeholder="选择结束日期"
            size="sm"
            :clearable="true"
            :enable-time="false"
          />
          <BaseInput
            v-model="filters.keyword"
            label="流水备注"
            placeholder="搜索调整原因、冲销备注..."
            size="sm"
            clearable
            @keyup.enter="handleSearch"
          />
          <div class="flex items-center gap-2">
            <BaseButton type="primary" size="sm" @click="handleSearch">
              查询
            </BaseButton>
            <BaseButton type="secondary" size="sm" @click="handleReset">
              重置
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- 流水审查明细 -->
      <div class="bg-primary rounded-lg shadow-sm border border-secondary">
        <div class="p-4 sm:px-6 border-b border-muted flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-sm sm:text-base font-semibold text-text-primary">流水变动明细</span>
            <span
              v-if="filters.billId"
              class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-info-bg/20 text-info-text"
            >
              正在追踪账单 #{{ filters.billId }}
              <button type="button" class="underline ml-1" @click="clearBillTrace">清除</button>
            </span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-sm text-text-muted">每页</span>
            <BaseSelect
              v-model="pagination.pageSize"
              :options="pageSizeOptions"
              size="sm"
              @change="handlePageSizeChange"
            />
            <span class="text-sm text-text-muted">条</span>
          </div>
        </div>

        <div class="p-3 sm:p-4">
          <LoadingSpinner v-if="loading" text="加载流水中..." />

          <div v-else-if="errorMessage" class="text-center py-12 space-y-3">
            <p class="text-error-text">{{ errorMessage }}</p>
            <BaseButton type="secondary" size="sm" @click="fetchFlows">
              重新加载
            </BaseButton>
          </div>

          <div v-else-if="flows.length === 0" class="text-center py-12">
            <p class="text-text-muted">暂无符合条件的流水记录</p>
          </div>

          <template v-else>
            <!-- 桌面端审查表格 -->
            <div class="hidden md:block overflow-x-auto">
              <table class="w-full text-sm text-left border-collapse">
                <thead>
                  <tr class="border-b border-muted text-xs text-text-muted">
                    <th class="py-2.5 px-3 font-medium whitespace-nowrap">流水 / 序号</th>
                    <th v-if="!selectedAccount" class="py-2.5 px-3 font-medium whitespace-nowrap">账户</th>
                    <th class="py-2.5 px-3 font-medium whitespace-nowrap">操作类型</th>
                    <th class="py-2.5 px-3 font-medium text-right whitespace-nowrap">变动前余额</th>
                    <th class="py-2.5 px-3 font-medium text-right whitespace-nowrap">变动金额</th>
                    <th class="py-2.5 px-3 font-medium text-right whitespace-nowrap">变动后余额</th>
                    <th class="py-2.5 px-3 font-medium">变动说明 / 关联单据</th>
                    <th class="py-2.5 px-3 font-medium whitespace-nowrap">业务 / 记账时间</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-muted">
                  <tr
                    v-for="flow in flows"
                    :key="flow.id"
                    class="hover:bg-card-primary/60 transition-colors align-top"
                  >
                    <td class="py-3 px-3 whitespace-nowrap font-mono text-xs">
                      <div class="text-text-primary font-medium">#{{ flow.id }}</div>
                      <div class="text-text-muted">seq {{ flow.seq }}</div>
                    </td>
                    <td v-if="!selectedAccount" class="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        class="text-left text-info-text hover:underline font-medium"
                        @click="selectAccount(flow.account_id)"
                      >
                        {{ flow.account_name }}
                      </button>
                      <span
                        v-if="flow.account_archived"
                        class="ml-1 px-1.5 py-0.5 rounded text-[11px] bg-muted text-text-muted"
                      >
                        归档
                      </span>
                    </td>
                    <td class="py-3 px-3 whitespace-nowrap space-y-1">
                      <div class="flex items-center gap-1.5">
                        <span
                          :class="[
                            'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                            getFlowTypeMeta(flow.flow_type).badgeClass
                          ]"
                        >
                          {{ getFlowTypeMeta(flow.flow_type).label }}
                        </span>
                        <span
                          v-if="flow.source === 'migration'"
                          class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] bg-gray-500/15 text-text-muted"
                        >
                          迁移
                        </span>
                      </div>
                      <div v-if="flow.reversal_of" class="text-xs text-amber-600 dark:text-amber-400 font-mono">
                        冲销流水 #{{ flow.reversal_of }}
                      </div>
                    </td>
                    <td class="py-3 px-3 text-right whitespace-nowrap tabular-nums text-text-secondary">
                      {{ formatAmount(flow.balance_before) }}
                    </td>
                    <td
                      :class="[
                        'py-3 px-3 text-right whitespace-nowrap tabular-nums font-semibold',
                        getAmountClass(flow.amount)
                      ]"
                    >
                      {{ formatSignedAmount(flow.amount) }}
                    </td>
                    <td class="py-3 px-3 text-right whitespace-nowrap tabular-nums font-semibold text-text-primary">
                      {{ formatAmount(flow.balance_after) }}
                    </td>
                    <td class="py-3 px-3 min-w-[220px] space-y-1">
                      <div v-if="flow.remark" class="text-text-primary break-all">
                        {{ flow.remark }}
                      </div>
                      <div v-if="flow.bill_id" class="flex flex-wrap items-center gap-2 text-xs">
                        <button
                          type="button"
                          class="font-mono text-info-text hover:underline"
                          title="按该账单 ID 筛选其全部流水"
                          @click="traceByBillId(flow.bill_id)"
                        >
                          账单 #{{ flow.bill_id }}
                        </button>
                        <span v-if="flow.bill_summary" class="text-text-secondary">
                          {{ formatBillSummary(flow) }}
                        </span>
                        <span
                          v-if="flow.bill_summary && flow.bill_summary.status === 1"
                          class="px-1.5 py-0.5 rounded bg-muted text-text-muted"
                        >
                          已作废
                        </span>
                        <button
                          v-else-if="canOpenBill(flow)"
                          type="button"
                          class="text-info-text hover:underline"
                          @click="openBill(flow.bill_id)"
                        >
                          查看账单
                        </button>
                      </div>
                      <div v-if="!flow.remark && !flow.bill_id" class="text-xs text-text-muted">
                        -
                      </div>
                    </td>
                    <td class="py-3 px-3 whitespace-nowrap text-xs text-text-muted tabular-nums">
                      <div>业务：{{ flow.biz_date }}</div>
                      <div>记账：{{ flow.created_at }}</div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 移动端审查卡片 -->
            <div class="md:hidden divide-y divide-muted">
              <div v-for="flow in flows" :key="flow.id" class="py-3.5 px-1 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span
                      :class="[
                        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                        getFlowTypeMeta(flow.flow_type).badgeClass
                      ]"
                    >
                      {{ getFlowTypeMeta(flow.flow_type).label }}
                    </span>
                    <span class="text-xs font-mono text-text-muted">#{{ flow.id }} · seq {{ flow.seq }}</span>
                    <span
                      v-if="flow.source === 'migration'"
                      class="px-1.5 py-0.5 rounded text-[11px] bg-gray-500/15 text-text-muted"
                    >
                      迁移
                    </span>
                  </div>
                  <div :class="['text-base font-semibold tabular-nums', getAmountClass(flow.amount)]">
                    {{ formatSignedAmount(flow.amount) }}
                  </div>
                </div>

                <!-- 前后余额变动公式条 -->
                <div class="rounded bg-card-primary px-3 py-2 flex items-center justify-between text-xs tabular-nums">
                  <div>
                    <span class="text-text-muted">变动前 </span>
                    <span class="text-text-secondary">{{ formatAmount(flow.balance_before) }}</span>
                  </div>
                  <span class="text-text-muted">→</span>
                  <div>
                    <span class="text-text-muted">变动后 </span>
                    <span class="font-semibold text-text-primary">{{ formatAmount(flow.balance_after) }}</span>
                  </div>
                </div>

                <!-- 账户、冲销、备注与关联账单 -->
                <div class="space-y-1 text-xs">
                  <div v-if="!selectedAccount" class="flex items-center gap-1.5">
                    <span class="text-text-muted">账户：</span>
                    <button
                      type="button"
                      class="text-info-text font-medium"
                      @click="selectAccount(flow.account_id)"
                    >
                      {{ flow.account_name }}
                    </button>
                    <span v-if="flow.account_archived" class="px-1.5 py-0.5 rounded bg-muted text-text-muted">
                      归档
                    </span>
                  </div>
                  <div v-if="flow.reversal_of" class="text-amber-600 dark:text-amber-400 font-mono">
                    冲销原流水 #{{ flow.reversal_of }}
                  </div>
                  <div v-if="flow.remark" class="text-text-primary break-all">
                    {{ flow.remark }}
                  </div>
                  <div v-if="flow.bill_id" class="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      class="font-mono text-info-text underline"
                      @click="traceByBillId(flow.bill_id)"
                    >
                      账单 #{{ flow.bill_id }}
                    </button>
                    <span v-if="flow.bill_summary" class="text-text-secondary">
                      {{ formatBillSummary(flow) }}
                    </span>
                    <span
                      v-if="flow.bill_summary && flow.bill_summary.status === 1"
                      class="px-1.5 py-0.5 rounded bg-muted text-text-muted"
                    >
                      已作废
                    </span>
                    <button
                      v-else-if="canOpenBill(flow)"
                      type="button"
                      class="text-info-text underline"
                      @click="openBill(flow.bill_id)"
                    >
                      查看账单
                    </button>
                  </div>
                  <div class="text-text-muted pt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>业务：{{ flow.biz_date }}</span>
                    <span>记账：{{ flow.created_at }}</span>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>

        <BasePagination
          :current-page="pagination.page"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          :total-pages="totalPages"
          @page-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAccountFlows } from '@/api/account'
import type { AccountFlow, AccountFlowType, FlowAccountInfo } from '@/types'
import { formatAmount, getAccountTypeName } from '@/utils'
import { PAGINATION_CONFIG } from '@/utils/constants'

import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BasePagination from '@/components/BasePagination.vue'
import BaseSelect from '@/components/BaseSelect.vue'
import DatePicker from '@/components/DatePicker.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import { iconMap, type IconType } from '@/components/icon'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const errorMessage = ref('')
const selectedAccount = ref<FlowAccountInfo | null>(null)
const chainIssues = ref<string[]>([])
const accounts = ref<FlowAccountInfo[]>([])
const flows = ref<AccountFlow[]>([])

const filters = reactive<{
  accountId: string
  flowType: AccountFlowType | 'all'
  source: 'all' | 'normal' | 'migration'
  billId: string
  keyword: string
  startDate: string
  endDate: string
}>({
  accountId: 'all',
  flowType: 'all',
  source: 'all',
  billId: '',
  keyword: '',
  startDate: '',
  endDate: '',
})

const pagination = reactive({
  page: 1,
  pageSize: PAGINATION_CONFIG.defaultPageSize,
  total: 0,
})

const totalPages = computed(() =>
  pagination.pageSize > 0 ? Math.ceil(pagination.total / pagination.pageSize) : 0
)

const accountOptions = computed(() => [
  { value: 'all', label: '全部账户（含已归档）' },
  ...accounts.value.map(acc => ({
    value: String(acc.id),
    label: acc.archived ? `${acc.name}（已归档）` : acc.name,
  })),
])

const flowTypeOptions = [
  { value: 'all', label: '全部操作类型' },
  { value: 'bill', label: '账单入账' },
  { value: 'reversal', label: '账单冲销' },
  { value: 'adjust', label: '余额调整' },
  { value: 'opening', label: '开户期初' },
  { value: 'migration', label: '迁移结转' },
]

const sourceOptions = [
  { value: 'all', label: '全部来源' },
  { value: 'normal', label: '正常记账' },
  { value: 'migration', label: '迁移结转' },
]

const pageSizeOptions = PAGINATION_CONFIG.pageSizeOptions.map(size => ({
  value: size,
  label: `${size}`,
}))

const FLOW_TYPE_META: Record<string, { label: string; badgeClass: string }> = {
  bill: {
    label: '账单入账',
    badgeClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  },
  reversal: {
    label: '账单冲销',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  adjust: {
    label: '余额调整',
    badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
  },
  opening: {
    label: '开户期初',
    badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
  migration: {
    label: '迁移结转',
    badgeClass: 'bg-gray-500/15 text-gray-600 dark:text-gray-400',
  },
}

const BILL_TYPE_LABELS: Record<string, string> = {
  expense: '支出',
  income: '收入',
  transfer: '转账',
}

function getFlowTypeMeta(flowType: string) {
  return FLOW_TYPE_META[flowType] ?? {
    label: flowType,
    badgeClass: 'bg-muted text-text-secondary',
  }
}

function formatBillSummary(flow: AccountFlow): string {
  if (!flow.bill_summary) return ''
  const parts: string[] = []
  const typeLabel = BILL_TYPE_LABELS[flow.bill_summary.bill_type] || flow.bill_summary.bill_type
  parts.push(flow.bill_summary.category_name ? `${typeLabel}·${flow.bill_summary.category_name}` : typeLabel)
  if (flow.bill_summary.description) {
    parts.push(flow.bill_summary.description)
  }
  return parts.join(' - ')
}

function getAmountClass(amount: number): string {
  if (amount > 0) return 'text-success-text'
  if (amount < 0) return 'text-error-text'
  return 'text-text-secondary'
}

function formatSignedAmount(amount: number): string {
  if (amount > 0) return `+${formatAmount(amount)}`
  if (amount < 0) return `-${formatAmount(Math.abs(amount))}`
  return formatAmount(0)
}

function canOpenBill(flow: AccountFlow): boolean {
  return Boolean(flow.bill_id && flow.bill_summary && flow.bill_summary.status === 0)
}

function openBill(billId?: number | null) {
  if (billId) {
    router.push(`/bills/edit/${billId}`)
  }
}

function syncRouteQuery() {
  const nextQuery: Record<string, string> = {}
  if (filters.accountId !== 'all') {
    nextQuery.accountId = filters.accountId
  }
  if (filters.billId.trim()) {
    nextQuery.billId = filters.billId.trim()
  }
  router.replace({ path: '/flows', query: nextQuery })
}

async function fetchFlows() {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await getAccountFlows({
      accountId: filters.accountId === 'all' ? undefined : filters.accountId,
      flowType: filters.flowType === 'all' ? undefined : filters.flowType,
      source: filters.source === 'all' ? undefined : filters.source,
      billId: filters.billId.trim() || undefined,
      keyword: filters.keyword.trim() || undefined,
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    selectedAccount.value = res.selected_account
    chainIssues.value = res.chain_issues
    accounts.value = res.accounts
    flows.value = res.flows
    pagination.total = res.total
  } catch (error: any) {
    console.error('获取账户流水失败:', error)
    errorMessage.value = error?.message || '获取账户流水失败，请稍后重试'
    flows.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  syncRouteQuery()
  fetchFlows()
}

function handleReset() {
  filters.accountId = 'all'
  filters.flowType = 'all'
  filters.source = 'all'
  filters.billId = ''
  filters.keyword = ''
  filters.startDate = ''
  filters.endDate = ''
  pagination.page = 1
  syncRouteQuery()
  fetchFlows()
}

function handleAccountFilterChange(value: string | number) {
  filters.accountId = String(value)
  pagination.page = 1
  syncRouteQuery()
  fetchFlows()
}

function selectAccount(accountId: number) {
  filters.accountId = String(accountId)
  pagination.page = 1
  syncRouteQuery()
  fetchFlows()
}

function traceByBillId(billId: number) {
  filters.billId = String(billId)
  pagination.page = 1
  syncRouteQuery()
  fetchFlows()
}

function clearBillTrace() {
  filters.billId = ''
  pagination.page = 1
  syncRouteQuery()
  fetchFlows()
}

function handlePageChange(page: number) {
  pagination.page = page
  fetchFlows()
}

function handlePageSizeChange(value: string | number) {
  const size = Number(value)
  if (!Number.isNaN(size) && size > 0) {
    pagination.pageSize = size
    pagination.page = 1
    fetchFlows()
  }
}

watch(
  () => [route.query.accountId, route.query.billId],
  ([accountId, billId]) => {
    const nextAcc = accountId ? String(accountId) : 'all'
    const nextBill = billId ? String(billId) : ''
    if (nextAcc !== filters.accountId || nextBill !== filters.billId) {
      filters.accountId = nextAcc
      filters.billId = nextBill
      pagination.page = 1
      fetchFlows()
    }
  }
)

onMounted(() => {
  if (route.query.accountId) {
    filters.accountId = String(route.query.accountId)
  }
  if (route.query.billId) {
    filters.billId = String(route.query.billId)
  }
  fetchFlows()
})
</script>
