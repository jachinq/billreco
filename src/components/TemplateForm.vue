<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- 模板名称 -->
    <BaseInput
      v-model="form.name"
      label="模板名称"
      placeholder="请输入模板名称"
      required
      :error="errors.name"
    />

    <!-- 模板描述 -->
    <div>
      <label class="block text-sm font-medium text-text-secondary mb-2">模板描述</label>
      <textarea
        v-model="form.description"
        class="block w-full border border-muted rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        rows="3"
        placeholder="请输入模板描述（可选）"
      ></textarea>
    </div>

    <!-- 账单类型 -->
    <div>
      <label class="block text-sm font-medium text-text-secondary mb-2">账单类型</label>
      <div class="grid grid-cols-3 gap-3">
        <button
          v-for="type in billTypes"
          :key="type.value"
          type="button"
          :class="[
            'p-3 border rounded-lg text-sm font-medium transition-colors cursor-pointer',
            form.bill_type === type.value
              ? 'border-info-border bg-info-bg text-info-text'
              : 'border-secondary bg-primary text-text-secondary hover:bg-muted'
          ]"
          @click="form.bill_type = type.value"
        >
          <span class="mr-1">{{ type.icon }}</span>
          <span>{{ type.label }}</span>
        </button>
      </div>
    </div>

    <!-- 分类选择 (支出和收入时显示) -->
    <CategorySelect
      v-if="form.bill_type !== 'transfer'"
      v-model="categorySelection"
      :type="form.bill_type"
      label="分类"
      :error="errors.categoryId"
    />

    <!-- 金额 -->
    <div>
      <label class="block text-sm font-medium text-text-secondary mb-2">金额</label>
      <div class="flex gap-2 items-center">
        <input
          v-model="form.amount"
          type="number"
          step="0.01"
          min="0"
          class="flex-1 block w-full border border-muted rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          placeholder="请输入金额（可选）"
        />
        <BaseButton type="text" html-type="button" @click="showCalculator = !showCalculator">
          计算器
        </BaseButton>
      </div>
      <p class="mt-1 text-sm text-text-muted">留空表示使用模板时需要手动输入金额</p>
      <span v-if="errors.amount" class="ml-1 text-sm text-error-text">{{ errors.amount }}</span>
    </div>

    <!-- 计算器 -->
    <Calculator
      v-if="showCalculator"
      :initial-value="form.amount"
      :precision="2"
      @result="handleCalculatorResult"
      @cancel="showCalculator = false"
    />

    <!-- 账户选择 -->
    <template v-if="form.bill_type === 'transfer'">
      <!-- 转出账户 -->
      <BaseSelect
        v-model="form.account_id"
        :options="accountOptions"
        label="转出账户"
        placeholder="请选择转出账户（可选）"
        :error="errors.accountId"
      />

      <!-- 转入账户 -->
      <BaseSelect
        v-model="form.target_account_id"
        :options="targetAccountOptions"
        label="转入账户"
        placeholder="请选择转入账户（可选）"
        :error="errors.targetAccountId"
      />
    </template>
    <template v-else>
      <div>
        <label class="block text-sm font-medium text-text-secondary mb-2">账户</label>
        <BaseSelect
          v-model="form.account_id"
          :options="accountOptions"
          placeholder="请选择账户（可选）"
          :error="errors.accountId"
        />
        <p class="mt-1 text-sm text-text-muted">留空表示使用模板时需要手动选择账户</p>
      </div>
    </template>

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
    <p v-if="error" class="text-sm text-error-text">{{ error }}</p>
  </form>
</template>

<script setup lang="ts">
import { reactive, computed, watch, ref } from 'vue'
import { useCategoryStore } from '@/stores/category'
import { useAccountStore } from '@/stores/account'
import type { Template, TemplateFormType } from '@/types'
import { isPositiveAmount } from '@/utils'
import BaseInput from './BaseInput.vue'
import BaseSelect from './BaseSelect.vue'
import BaseButton from './BaseButton.vue'
import CategorySelect from './CategorySelect.vue'
import Calculator from './Calculator.vue'

interface Props {
  template?: Template | null
  loading?: boolean
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<{
  submit: [form: TemplateFormType]
  cancel: []
}>()

const categoryStore = useCategoryStore()
const accountStore = useAccountStore()

const isEdit = computed(() => !!props.template)

// 表单数据
const form = reactive<TemplateFormType>({
  name: '',
  description: '',
  bill_type: 'expense',
  amount: '',
  category_id: '',
  account_id: '',
  target_account_id: ''
})

// 分类选择数据
const categorySelection = ref<{ parentId?: string; childId?: string }>({})

// 表单验证错误
const errors = reactive({
  name: '',
  amount: '',
  categoryId: '',
  accountId: '',
  targetAccountId: ''
})

const showCalculator = ref(false)

// 账单类型选项
const billTypes: Array<{
  value: 'expense' | 'income' | 'transfer'
  label: string
  icon: string
}> = [
  { value: 'expense', label: '支出', icon: '💰' },
  { value: 'income', label: '收入', icon: '💵' },
  { value: 'transfer', label: '转账', icon: '🔄' }
]

// 账户选项
const accountOptions = computed(() => {
  const options = accountStore.accounts.map(account => ({
    value: account.id,
    label: account.name
  }))
  
  // 添加空选项
  return [
    { value: '', label: '不设置默认账户' },
    ...options
  ]
})

// 转入账户选项（排除转出账户）
const targetAccountOptions = computed(() => {
  const options = accountStore.accounts
    .filter(account => account.id !== form.account_id)
    .map(account => ({
      value: account.id,
      label: account.name
    }))
  
  return [
    { value: '', label: '不设置默认转入账户' },
    ...options
  ]
})

// 监听账单类型变化
watch(() => form.bill_type, () => {
  form.category_id = ''
  categorySelection.value = {}
  form.target_account_id = ''
  clearErrors()
})

// 监听分类选择变化
watch(categorySelection, (newSelection) => {
  form.category_id = newSelection.childId || newSelection.parentId || ''
}, { deep: true })

// 监听转出账户变化
watch(() => form.account_id, () => {
  if (form.bill_type === 'transfer' && form.target_account_id === form.account_id) {
    form.target_account_id = ''
  }
})

// 监听模板数据变化，初始化表单
watch(() => props.template, (newTemplate) => {
  if (newTemplate) {
    const templateData: TemplateFormType = {
      name: newTemplate.name,
      description: newTemplate.description || '',
      bill_type: newTemplate.bill_type,
      amount: newTemplate.amount || '',
      category_id: newTemplate.category_id || '',
      account_id: newTemplate.account_id || '',
      target_account_id: newTemplate.target_account_id || ''
    }
    
    Object.assign(form, templateData)

    // 初始化分类选择状态
    if (newTemplate.category_id) {
      const category = categoryStore.getCategoryById(newTemplate.category_id)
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
    } else {
      categorySelection.value = {}
    }
  } else {
    // 重置表单
    Object.assign(form, {
      name: '',
      description: '',
      bill_type: 'expense',
      amount: '',
      category_id: '',
      account_id: '',
      target_account_id: ''
    })
    categorySelection.value = {}
  }
}, { immediate: true, deep: true })

// 表单验证
function validateForm(): boolean {
  clearErrors()
  let isValid = true

  // 验证模板名称
  if (!form.name.trim()) {
    errors.name = '请输入模板名称'
    isValid = false
  } else if (form.name.trim().length > 50) {
    errors.name = '模板名称不能超过50个字符'
    isValid = false
  }

  // 验证金额（如果填写了）
  if (form.amount && !isPositiveAmount(form.amount)) {
    errors.amount = '请输入大于 0 的金额'
    isValid = false
  }

  // 转账类型需要验证账户不能相同
  if (form.bill_type === 'transfer' && form.account_id && form.target_account_id) {
    if (form.account_id === form.target_account_id) {
      errors.targetAccountId = '转入账户不能与转出账户相同'
      isValid = false
    }
  }

  return isValid
}

// 清空错误信息
function clearErrors() {
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = ''
  })
}

// 计算器结果处理
function handleCalculatorResult(value: number) {
  form.amount = value
  showCalculator.value = false
}

// 提交表单
function handleSubmit() {
  if (validateForm()) {
    // 处理空值
    const submitData = { ...form }
    if (submitData.amount === '') {
      delete submitData.amount
    }
    if (submitData.category_id === '') {
      delete submitData.category_id
    }
    if (submitData.account_id === '') {
      delete submitData.account_id
    }
    if (submitData.target_account_id === '') {
      delete submitData.target_account_id
    }

    // 将账户id转为数字
    if (submitData.account_id) {
      submitData.account_id = Number(submitData.account_id)
    }
    if (submitData.target_account_id) {
      submitData.target_account_id = Number(submitData.target_account_id)
    }
    
    emit('submit', submitData)
  }
}
</script>