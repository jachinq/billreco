<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- 账单类型 -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">账单类型</label>
      <div class="grid grid-cols-3 gap-3">
        <button
          v-for="type in billTypes"
          :key="type.value"
          type="button"
          :class="[
            'py-3 px-4 border rounded-lg text-sm font-medium transition-colors',
            form.type === type.value
              ? 'border-blue-500 bg-blue-50 text-blue-700'
              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          ]"
          @click="form.type = type.value"
        >
          <div class="text-lg mb-1">{{ type.icon }}</div>
          <div>{{ type.label }}</div>
        </button>
      </div>
    </div>

    <!-- 金额 -->
    <BaseInput
      v-model="form.amount"
      type="number"
      label="金额"
      placeholder="请输入金额"
      required
      :error="errors.amount"
    />

    <!-- 分类选择 (支出和收入时显示) -->
    <CategorySelect
      v-if="form.type !== 'transfer'"
      v-model="categorySelection"
      :type="form.type"
      label="分类"
      required
      :error="errors.categoryId"
    />

    <!-- 账户选择 -->
    <BaseSelect
      v-model="form.accountId"
      :options="accountOptions"
      :label="form.type === 'transfer' ? '转出账户' : '账户'"
      placeholder="请选择账户"
      required
      :error="errors.accountId"
    />

    <!-- 转入账户 (转账时显示) -->
    <BaseSelect
      v-if="form.type === 'transfer'"
      v-model="form.targetAccountId"
      :options="targetAccountOptions"
      label="转入账户"
      placeholder="请选择转入账户"
      required
      :error="errors.targetAccountId"
    />

    <!-- 时间 -->
    <BaseInput
      v-model="form.date"
      type="date"
      label="时间"
      required
      :error="errors.date"
    />

    <!-- 备注 -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
      <textarea
        v-model="form.description"
        rows="3"
        class="block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        placeholder="请输入备注信息（可选）"
      ></textarea>
    </div>

    <!-- 提交按钮 -->
    <div class="flex justify-end space-x-3">
      <BaseButton
        type="secondary"
        @click="$emit('cancel')"
      >
        取消
      </BaseButton>
      <BaseButton
        type="primary"
        html-type="submit"
        :loading="loading"
      >
        {{ isEdit ? '更新' : '保存' }}
      </BaseButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive, computed, watch, ref } from 'vue'
import { useCategoryStore } from '@/stores/category'
import { useAccountStore } from '@/stores/account'
import type { Bill, BillFormType } from '@/types'
import { getToday, isValidAmount } from '@/utils'
import BaseInput from './BaseInput.vue'
import BaseSelect from './BaseSelect.vue'
import BaseButton from './BaseButton.vue'
import CategorySelect from './CategorySelect.vue'

interface Props {
  bill?: Bill
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<{
  submit: [form: BillFormType]
  cancel: []
}>()

const categoryStore = useCategoryStore()
const accountStore = useAccountStore()

const isEdit = computed(() => !!props.bill)

// 表单数据
const form = reactive<BillFormType>({
  type: 'expense',
  amount: '',
  categoryId: '',
  accountId: '',
  targetAccountId: '',
  description: '',
  date: getToday()
})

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
  return accountStore.accounts.map(account => ({
    value: account.id,
    label: account.name
  }))
})

// 转入账户选项（排除转出账户）
const targetAccountOptions = computed(() => {
  return accountStore.accounts
    .filter(account => account.id !== form.accountId)
    .map(account => ({
      value: account.id,
      label: account.name
    }))
})

// 监听账单类型变化，清空分类选择
watch(() => form.type, () => {
  form.categoryId = ''
  categorySelection.value = {}
  form.targetAccountId = ''
  clearErrors()
})

// 监听分类选择变化，更新表单中的 categoryId
watch(categorySelection, (newSelection) => {
  // 优先使用子分类，如果没有则使用父分类
  form.categoryId = newSelection.childId || newSelection.parentId || ''
}, { deep: true })

// 监听转出账户变化，清空转入账户
watch(() => form.accountId, () => {
  if (form.type === 'transfer' && form.targetAccountId === form.accountId) {
    form.targetAccountId = ''
  }
})

// 初始化表单数据
if (props.bill) {
  Object.assign(form, {
    type: props.bill.type,
    amount: props.bill.amount,
    categoryId: props.bill.categoryId || '',
    accountId: props.bill.accountId,
    targetAccountId: props.bill.targetAccountId || '',
    description: props.bill.description || '',
    date: props.bill.date
  })
  
  // 初始化分类选择状态
  if (props.bill.categoryId) {
    const category = categoryStore.getCategoryById(props.bill.categoryId)
    if (category) {
      if (category.parentId) {
        // 如果是二级分类
        categorySelection.value = {
          parentId: category.parentId,
          childId: category.id
        }
      } else {
        // 如果是一级分类
        categorySelection.value = {
          parentId: category.id
        }
      }
    }
  }
}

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
  if (form.type !== 'transfer' && !form.categoryId) {
    errors.categoryId = '请选择分类'
    isValid = false
  }

  // 验证账户
  if (!form.accountId) {
    errors.accountId = '请选择账户'
    isValid = false
  }

  // 验证转入账户（转账时需要）
  if (form.type === 'transfer') {
    if (!form.targetAccountId) {
      errors.targetAccountId = '请选择转入账户'
      isValid = false
    } else if (form.targetAccountId === form.accountId) {
      errors.targetAccountId = '转入账户不能与转出账户相同'
      isValid = false
    }
  }

  // 验证日期
  if (!form.date) {
    errors.date = '请选择日期'
    isValid = false
  }

  return isValid
}

// 清空错误信息
function clearErrors() {
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = ''
  })
}

// 提交表单
function handleSubmit() {
  if (validateForm()) {
    emit('submit', { ...form })
  }
}
</script>
