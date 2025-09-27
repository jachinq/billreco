<template>
  <form>
    <!-- 账单类型 -->
    <div class="px-2 sm:px-4">
      <!-- <label class="block text-sm font-medium text-text-secondary mb-2">账单类型</label> -->
      <div v-if="!isEdit" class="grid grid-cols-3 gap-3 mb-4">
        <button v-for="type in billTypes" :key="type.value" type="button" :class="[
          'p-1 border rounded-lg text-sm font-medium transition-colors cursor-pointer',
          form.bill_type === type.value
            ? 'border-info-border bg-info-bg text-info-text'
            : 'border-secondary bg-primary text-text-secondary hover:bg-muted'
        ]" @click="form.bill_type = (type.value as any)">
          <span class="mr-1">{{ type.icon }}</span>
          <span>{{ type.label }}</span>
        </button>
      </div>
      <!-- 编辑场景下，不允许修改账单类型 -->
      <!-- <div v-else v-for="type in billTypes">
        <button v-if="type.value === form.bill_type" :key="type.value" type="button" :class="[
          'p-2 border rounded-lg text-sm font-medium transition-colors cursor-pointer',
          form.bill_type === type.value
            ? 'border-info-border bg-info-bg text-info-text'
            : 'border-secondary bg-primary text-text-secondary hover:bg-muted'
        ]" @click="form.bill_type = type.value">
          <span class="mr-1">{{ type.icon }}</span>
          <span>{{ type.label }}</span>
        </button>
      </div> -->
    </div>

    <div v-if="form.bill_type === 'transfer'" class="px-2 sm:px-4 flex gap-4 items-center justify-center">
      <!-- 账户选择 -->
      <div class="w-32 h-32 bg-card-primary hover:bg-card-primary/50 active:bg-card-primary/70 rounded-2xl px-4 py-2 text-sm text-text-primary cursor-pointer flex items-center justify-center"
        @click="showAccountModal = true">
        <span>{{ displayAccount || '无账户' }}</span>
      </div>

      <component :is="iconMap.arrowRight" class="w-8 h-8 fill-text-secondary" />

      <!-- 转入账户 (转账时显示) -->
      <div class="w-32 h-32 bg-card-primary hover:bg-card-primary/50 active:bg-card-primary/70 rounded-2xl px-4 py-2 text-sm text-text-primary cursor-pointer flex items-center justify-center"
        @click="showTargetAccountModal = true">
        <span>{{ displayTargetAccount || '无账户' }}</span>
      </div>
    </div>

    <!-- 分类选择 (支出和收入时显示) -->
    <div class="px-2 sm:px-4">
      <CategorySelect v-if="form.bill_type !== 'transfer'" v-model="categorySelection" :type="form.bill_type" required
        :error="errors.categoryId" />
    </div>

    <!-- 错误信息 -->
    <div class="grid px-2 sm:px-4 text-sm text-error-text">
      <span v-if="props.error"> {{ props.error }}</span>
      <span v-if="errors.amount">{{ errors.amount }}</span>
      <span v-if="errors.date"> {{ errors.date }}</span>
      <span v-if="form.bill_type !== 'transfer' && errors.accountId"> {{
        errors.accountId
      }}</span>
    </div>

    <!-- 金额 -->
    <div class="px-2 sm:px-4 mt-2 mb-6">
      <Calculator :initial-value="form.amount" :precision="2" :confirm-label="isEdit ? '更新' : '完成'"
        @result="handleResult" @confirm="handleSubmit" @input="errors.amount = ''">
        <template #before>
          <!-- 备注 -->
          <div class="rounded-md px-4 py-2 text-sm text-text-primary" @click="showDescriptionModal = true">
            <span class="cursor-pointer break-keep">{{ displayDescription }}</span>
          </div>

          <!-- 更多填写项 -->
          <div class="flex gap-2">
            <!-- 时间 -->
            <div class="bg-card-primary rounded-md px-4 py-2 text-sm text-text-primary cursor-pointer"
              @click="showDatePicker = true">
              <DatePicker v-model="form.date" required :error="errors.date" :clearable="false" :enable-time="true"
                placeholder="请选择日期" :custom-show="true" :show="showDatePicker" @close="showDatePicker = false">
                <template #show>
                  <span>{{ displayDate }}</span>
                </template>
              </DatePicker>
            </div>
            <!-- 支出/收入账户 -->
            <div class="bg-card-primary rounded-md px-4 py-2 text-sm text-text-primary cursor-pointer"
              @click="showAccountModal = true">
              <span>{{ displayAccount || '无账户' }}</span>
            </div>
          </div>
        </template>
      </Calculator>
    </div>
  </form>

  <!-- 账户弹窗 -->
  <BaseModal :model-value="showAccountModal" title="账户选择" @close="showAccountModal = false">
    <BaseRadioGroup v-model="form.account_id" :options="accountOptions" label="账户" placeholder="请选择账户" required
      :error="errors.accountId" variant="card" layout="vertical" size="md"
      @change="showAccountModal = false; errors.accountId = ''" />
  </BaseModal>

  <!-- 转入账户弹窗 -->
  <BaseModal :model-value="showTargetAccountModal" title="转入账户选择" @close="showTargetAccountModal = false">
    <BaseRadioGroup v-model="form.target_account_id" :options="targetAccountOptions" label="账户" placeholder="请选择账户"
      required :error="errors.targetAccountId" variant="card" layout="vertical" size="md"
      @change="showTargetAccountModal = false; errors.targetAccountId = ''" />
  </BaseModal>

  <!-- 备注弹窗 -->
  <BaseModal :model-value="showDescriptionModal" title="备注" @close="showDescriptionModal = false"
    :close-on-backdrop="true">
    <div class="grid gap-2">
      <textarea v-auto-select auto-select v-model="form.description" :rows="5"
        class="block w-full text-sm sm:text-base border border-muted rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        placeholder="填写备注"></textarea>
      <div class="grid grid-cols-2 gap-2">
        <BaseButton type="danger" size="sm" @click="form.description = ''">清空</BaseButton>
        <BaseButton type="primary" size="sm" @click="showDescriptionModal = false">关闭</BaseButton>
      </div>
    </div>
  </BaseModal>

  <!-- 模板弹窗 -->
  <BaseModal :model-value="useTemplate" title="模板选择" @close="$emit('closeTemplate')" :close-on-backdrop="true">
    <TemplateSelect v-model="selectedTemplate" :bill-type="form.bill_type" placeholder="选择一个模板快速填充表单"
      :show-details="false" />
  </BaseModal>
</template>

<script setup lang="ts">

import { reactive, computed, watch, ref, onMounted } from 'vue'
import { useCategoryStore } from '@/stores/category'
import { useAccountStore } from '@/stores/account'
import type { Bill, BillFormType, Template } from '@/types'
import { formatDate, getTodayDateTime, isToday, isValidAmount } from '@/utils'
import BaseButton from './BaseButton.vue'
import CategorySelect from './CategorySelect.vue'
import { useAuthStore } from '@/stores'
import BaseRadioGroup from './BaseRadioGroup.vue'
import Calculator from './Calculator.vue'
import DatePicker from './DatePicker.vue'
import TemplateSelect from './TemplateSelect.vue'
import BaseModal from './BaseModal.vue'
import { BILL_TYPES } from '@/utils/constants'
import { iconMap } from './icon'

interface Props {
  bill?: Bill
  loading?: boolean
  useTemplate?: boolean
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  useTemplate: false,
  error: ''
})

const emit = defineEmits<{
  submit: [form: BillFormType]
  cancel: [],
  closeTemplate: []
}>()

const categoryStore = useCategoryStore()
const accountStore = useAccountStore()

const isEdit = computed(() => !!props.bill)

const showDatePicker = ref(false)
const showAccountModal = ref(false)
const showTargetAccountModal = ref(false)
const showDescriptionModal = ref(false)
const displayDate = computed(() => isToday(form.date) ? '今天·' + formatDate(form.date, "HH:mm") : formatDate(form.date, "MM-DD HH:mm"))
const displayAccount = computed(() => accountOptions.value.find(option => option.value === form.account_id)?.label)
const displayTargetAccount = computed(() => targetAccountOptions.value.find(option => option.value === form.target_account_id)?.label)
const displayDescription = computed(() => {
  if (!form.description) {
    return '无备注'
  }
  const limit = 32
  return form.description.length > limit ? form.description.substring(0, 32) + '...' : form.description
})

// 表单数据
const defaultForm: BillFormType = {
  bill_type: 'expense',
  amount: '',
  category_id: '',
  account_id: '',
  target_account_id: '',
  description: '',
  date: getTodayDateTime()
}
const form = reactive<BillFormType>(defaultForm)

// 分类选择数据
const categorySelection = ref<{ parentId?: string; childId?: string }>({})

// 表单验证错误
const errors = reactive({
  amount: '',
  categoryId: '',
  accountId: '',
  targetAccountId: '',
  date: ''
})

// 账单类型选项
const billTypes = BILL_TYPES

// 账户选项
const accountOptions = computed(() => {
  return accountStore.accounts.map(account => ({
    value: account.id,
    label: account.name,
    style: `background-color: ${account.color}`
  }))
})

// 转入账户选项（排除转出账户）
const targetAccountOptions = computed(() => {
  return accountStore.accounts
    .filter(account => account.id !== form.account_id)
    .map(account => ({
      value: account.id,
      label: account.name,
      style: `background-color: ${account.color}`
    }))
})

// 监听账单类型变化，清空分类选择
watch(() => form.bill_type, () => {
  form.category_id = ''
  categorySelection.value = {}
  clearErrors()
})

// 监听分类选择变化，更新表单中的 categoryId
watch(categorySelection, (newSelection) => {
  // 优先使用子分类，如果没有则使用父分类
  form.category_id = newSelection.childId || newSelection.parentId || ''
}, { deep: true })

// 监听转出账户变化，清空转入账户
watch(() => form.account_id, () => {
  if (form.bill_type === 'transfer' && form.target_account_id === form.account_id) {
    form.target_account_id = ''
  }
})

watch(() => props.bill, (newBill) => {
  // 初始化表单数据
  if (newBill) {
    const oldData: BillFormType = {
      bill_type: newBill.bill_type,
      amount: newBill.amount,
      category_id: newBill.category_id || '',
      account_id: newBill.account_id,
      target_account_id: newBill.target_account_id || '',
      description: newBill.description || '',
      date: newBill.date
    };
    Object.assign(form, oldData)

    // 初始化分类选择状态
    if (newBill.category_id) {
      const category = categoryStore.getCategoryById(newBill.category_id)
      console.log('init category selection', newBill.category_id, category)
      if (category) {
        if (category.parent_id) {
          // 如果是二级分类
          categorySelection.value = {
            parentId: category.parent_id,
            childId: category.id
          }
        } else {
          // 如果是一级分类
          categorySelection.value = {
            parentId: category.id
          }
        }
      } else {
        console.log('category not found', newBill.category_id, categoryStore.categoryMap)
      }
    } else {
      // 清空分类选择
      categorySelection.value = {}
    }

    console.log('bill changed', form, newBill, categorySelection.value)

  }
}, { immediate: true, deep: true })

// 表单验证
function validateForm(): boolean {
  clearErrors()
  let isValid = true

  // 验证金额
  if (!form.amount || !isValidAmount(form.amount)) {
    errors.amount = '请输入有效的金额'
    isValid = false
  }

  // 验证分类（支出和收入需要分类）
  if (form.bill_type !== 'transfer' && !form.category_id) {
    errors.categoryId = '请选择分类'
    isValid = false
  }

  // 验证账户
  if (!form.account_id) {
    errors.accountId = '请选择账户'
    if (form.bill_type === 'transfer') {
      errors.targetAccountId = '请选择转出账户'
    }
    isValid = false
  }

  // 验证转入账户（转账时需要）
  if (form.bill_type === 'transfer') {
    if (!form.target_account_id) {
      errors.targetAccountId = '请选择转入账户'
      isValid = false
    } else if (form.target_account_id === form.account_id) {
      errors.targetAccountId = '转入账户不能与转出账户相同'
      isValid = false
    }
  }

  // 验证日期
  if (!form.date) {
    errors.date = '请选择日期'
    isValid = false
  }

  // 验证用户是否登录
  if (!authStore.user) {
    errors.date = '请先登录'
    isValid = false
  }

  if (form.target_account_id === '') {
    form.target_account_id = 0;
  }

  if (form.bill_type === 'transfer') {
    form.category_id = 0;
  }

  return isValid
}

// 清空错误信息
function clearErrors() {
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = ''
  })
}

function handleResult(value: number) {
  form.amount = value;
}

const authStore = useAuthStore();

const selectedTemplate = ref<Template | null>(null)
watch(selectedTemplate, (newTemplate) => {
  applyTemplate(newTemplate)
  emit("closeTemplate")
})

// 应用模板方法
function applyTemplate(template: Template | null) {
  if (!template) return

  // 设置账单类型
  form.bill_type = template.bill_type

  // 设置金额
  if (template.amount) {
    form.amount = template.amount
  }

  // 设置分类
  if (template.category_id) {
    form.category_id = template.category_id

    // 更新分类选择状态
    const category = categoryStore.getCategoryById(template.category_id)
    if (category) {
      if (category.parent_id) {
        // 二级分类
        categorySelection.value = {
          parentId: category.parent_id,
          childId: category.id
        }
      } else {
        // 一级分类
        categorySelection.value = {
          parentId: category.id
        }
      }
    }
  }

  // 设置账户
  if (template.account_id) {
    form.account_id = template.account_id
  }

  // 设置转入账户（转账类型）
  if (template.target_account_id) {
    form.target_account_id = template.target_account_id
  }

  console.log('apply template', template, form, categorySelection.value)
  // 不设置时间，保持当前时间
  // 不设置备注，让用户自己填写
}

onMounted(() => {
  accountStore.fetchAccounts()
  categoryStore.fetchCategories()
})

// 提交表单
function handleSubmit() {
  if (validateForm()) {
    emit('submit', { ...form })
  }
}
</script>
