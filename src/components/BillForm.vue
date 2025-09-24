<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- 账单类型 -->
    <div>
      <label class="block text-sm font-medium text-text-secondary mb-2">账单类型</label>
      <div class="grid grid-cols-3 gap-3" v-if="!isEdit">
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
      <div v-else v-for="type in billTypes">
        <button v-if="type.value === form.bill_type" :key="type.value" type="button" :class="[
          'p-2 border rounded-lg text-sm font-medium transition-colors cursor-pointer',
          form.bill_type === type.value
            ? 'border-info-border bg-info-bg text-info-text'
            : 'border-secondary bg-primary text-text-secondary hover:bg-muted'
        ]" @click="form.bill_type = type.value">
          <span class="mr-1">{{ type.icon }}</span>
          <span>{{ type.label }}</span>
        </button>
      </div>
    </div>

    <!-- 分类选择 (支出和收入时显示) -->
    <CategorySelect v-if="form.bill_type !== 'transfer'" v-model="categorySelection" :type="form.bill_type" label="分类"
      required :error="errors.categoryId" />

    <!-- 金额 -->
    <div class="flex flex-col">
      <div class="flex gap-2 items-center justify-between">
        <input
          class="flex-2 block w-full border border-muted rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          v-model="form.amount" type="number" placeholder="请输入金额" step="0.01"/>
        <BaseButton type="text" class="cursor-pointer" html-type="button" @click="showCaculator = !showCaculator">计算器
        </BaseButton>
      </div>
    </div>
    <span v-if="errors.amount" class="ml-1 text-sm text-error-text">{{ errors.amount }}</span>

    <Calculator v-if="showCaculator" :initial-value="form.amount" :precision="2" @result="handleResult"
      @cancel="showCaculator = false" />

    <template v-if="form.bill_type === 'transfer'">
      <!-- 账户选择 -->
      <BaseRadioGroup v-model="form.account_id" :options="accountOptions" label="转出账户" placeholder="请选择账户" required
        :error="errors.accountId" variant="card" layout="horizontal" size="sm" />

      <!-- 转入账户 (转账时显示) -->
        <BaseRadioGroup v-model="form.target_account_id" :options="targetAccountOptions" label="转入账户" placeholder="请选择账户" required
        :error="errors.accountId" variant="card" layout="horizontal" size="sm" />
    </template>
    <template v-else>
      <BaseRadioGroup v-model="form.account_id" :options="accountOptions" label="账户" placeholder="请选择账户" required
        :error="errors.accountId" variant="card" layout="horizontal" size="sm" />
    </template>

    <!-- 时间 -->
    <DatePicker v-model="form.date" label="时间" required :error="errors.date" :clearable="false" :enable-time="true"
      placeholder="请选择日期" />

    <!-- 备注 -->
    <div>
      <input type="text" v-model="form.description"
        class="block w-full border border-muted rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        placeholder="备注"></input>
    </div>

    <!-- 提交按钮 -->
    <div class="flex justify-end space-x-3">
      <BaseButton type="secondary" @click="$emit('cancel')">
        取消
      </BaseButton>
      <BaseButton type="primary" html-type="submit" :loading="loading">
        {{ isEdit ? '更新' : '保存' }}
      </BaseButton>
    </div>

    <!-- 错误信息 -->
    <span v-if="props.error" class="text-sm text-error-text"> {{ props.error }}</span>
  </form>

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
import { getTodayDateTime, isValidAmount } from '@/utils'
import BaseButton from './BaseButton.vue'
import CategorySelect from './CategorySelect.vue'
import { useAuthStore } from '@/stores'
import BaseRadioGroup from './BaseRadioGroup.vue'
import Calculator from './Calculator.vue'
import DatePicker from './DatePicker.vue'
import TemplateSelect from './TemplateSelect.vue'
import BaseModal from './BaseModal.vue'
import { BILL_TYPES } from '@/utils/constants'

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

const showCaculator = ref(false);
function handleResult(value: number) {
  form.amount = value;
  showCaculator.value = false;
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
