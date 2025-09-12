<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- 账户名称 -->
    <BaseInput
      v-model="form.name"
      label="账户名称"
      placeholder="请输入账户名称"
      required
      :error="errors.name"
    />

    <!-- 账户类型 -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">账户类型</label>
      <div class="grid grid-cols-2 gap-3">
        <button
          v-for="type in accountTypes"
          :key="type.value"
          type="button"
          :class="[
            'py-3 px-4 border rounded-lg text-sm font-medium transition-colors',
            form.account_type === type.value
              ? 'border-blue-500 bg-blue-50 text-blue-700'
              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          ]"
          @click="form.account_type = type.value"
        >
          <div class="text-lg mb-1">{{ type.icon }}</div>
          <div>{{ type.label }}</div>
        </button>
      </div>
      <div v-if="errors.account_type" class="mt-1 text-sm text-error-text">
        {{ errors.account_type }}
      </div>
    </div>

    <!-- 初始余额 -->
    <BaseInput
      v-model="form.balance"
      type="number"
      step="0.01"
      label="初始余额"
      placeholder="请输入初始余额"
      required
      :error="errors.balance"
    />

    <!-- 颜色选择 -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">颜色标识</label>
      <div class="grid grid-cols-8 gap-2">
        <button
          v-for="color in colorOptions"
          :key="color"
          type="button"
          :class="[
            'w-8 h-8 rounded-full border-2 transition-all',
            form.color === color
              ? 'border-gray-900 scale-110'
              : 'border-gray-300 hover:scale-105'
          ]"
          :style="{ backgroundColor: color }"
          @click="form.color = color"
        />
      </div>
      <div class="mt-2">
        <input
          v-model="form.color"
          type="color"
          class="w-full h-8 border border-gray-300 rounded cursor-pointer"
          title="选择自定义颜色"
        />
      </div>
      <div v-if="errors.color" class="mt-1 text-sm text-error-text">
        {{ errors.color }}
      </div>
    </div>

    <!-- 账户描述 -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">账户描述</label>
      <textarea
        v-model="form.description"
        rows="3"
        class="block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        placeholder="请输入账户描述（可选）"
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
import { reactive, computed, watch } from 'vue'
import type { Account, AccountFormType } from '@/types'
import { ACCOUNT_TYPES, CHART_COLORS } from '@/utils/constants'
import { isValidAmount } from '@/utils'
import BaseInput from './BaseInput.vue'
import BaseButton from './BaseButton.vue'

interface Props {
  account?: Account | undefined
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<{
  submit: [form: AccountFormType]
  cancel: []
}>()

const isEdit = computed(() => !!props.account)

// 表单数据
const form = reactive<AccountFormType>({
  name: '',
  account_type: 'bank',
  balance: '',
  color: CHART_COLORS[0],
  description: ''
})

// 表单验证错误
const errors = reactive({
  name: '',
  account_type: '',
  balance: '',
  color: ''
})

// 账户类型选项
const accountTypes = ACCOUNT_TYPES

// 颜色选项
const colorOptions = CHART_COLORS

// 初始化表单数据
if (props.account) {
  Object.assign(form, {
    name: props.account.name,
    account_type: props.account.account_type,
    balance: props.account.balance,
    color: props.account.color,
    description: props.account.description || ''
  })
}

// 监听账户属性变化，重新初始化表单
watch(() => props.account, (newAccount: Account | undefined) => {
  if (newAccount) {
    Object.assign(form, {
      name: newAccount.name,
      account_type: newAccount.account_type,
      balance: newAccount.balance,
      color: newAccount.color,
      description: newAccount.description || ''
    })
  } else {
    // 重置表单
    Object.assign(form, {
      name: '',
      account_type: 'bank',
      balance: '',
      color: CHART_COLORS[0],
      description: ''
    })
  }
  clearErrors()
}, { deep: true })

// 表单验证
function validateForm(): boolean {
  clearErrors()
  let isValid = true

  // 验证账户名称
  if (!form.name.trim()) {
    errors.name = '请输入账户名称'
    isValid = false
  } else if (form.name.trim().length < 2) {
    errors.name = '账户名称至少需要2个字符'
    isValid = false
  } else if (form.name.trim().length > 20) {
    errors.name = '账户名称不能超过20个字符'
    isValid = false
  }

  // 验证账户类型
  if (!form.account_type) {
    errors.account_type = '请选择账户类型'
    isValid = false
  }

  // 验证初始余额
  if (form.balance === '' || form.balance === null || form.balance === undefined) {
    errors.balance = '请输入初始余额'
    isValid = false
  } else if (!isValidAmount(form.balance)) {
    errors.balance = '请输入有效的金额（最多保留2位小数）'
    isValid = false
  } else if (Number(form.balance) < 0) {
    errors.balance = '初始余额不能为负数'
    isValid = false
  }

  // 验证颜色
  if (!form.color) {
    errors.color = '请选择颜色标识'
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
    const submitData: AccountFormType = {
      name: form.name.trim(),
      account_type: form.account_type,
      balance: Number(form.balance),
      color: form.color,
      description: form.description?.trim() || undefined
    }
    emit('submit', submitData)
  }
}
</script>
