<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- 账户名称 -->
    <BaseInput v-model="form.name" label="账户名称" placeholder="请输入账户名称" required :error="errors.name" />

    <!-- 账户类型 -->
    <div>
      <label class="block text-sm font-medium text-text-muted mb-2">账户类型</label>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button v-for="type in accountTypes" :key="type.value" type="button" :class="['py-3 px-4 border rounded-lg text-sm font-medium transition-colors cursor-pointer flex flex-col items-center justify-center',
          form.account_type === type.value
            ? 'border-info-border  bg-info-bg text-info-text'
            : 'border-card-secondary bg-card-primary text-text-secondary hover:bg-card-hover-bg'
        ]" @click="form.account_type = type.value">
          <div class="text-lg mb-1">
            <component :is="iconMap[type.value as IconType]" class="w-6 h-6 fill-text-primary"/>
          </div>
          <div>{{ type.label }}</div>
        </button>
      </div>
      <div v-if="errors.account_type" class="mt-1 text-sm text-error-text">
        {{ errors.account_type }}
      </div>
    </div>

    <!-- 初始余额 -->
    <BaseInput v-model="form.balance" type="number" step="0.01" label="初始余额" placeholder="请输入初始余额" required
      :error="errors.balance" />

    <!-- 颜色选择 -->
    <div>
      <label class="block text-sm font-medium text-text-muted mb-2">分类颜色</label>
      <div class="flex flex-wrap gap-4">
        <button v-for="color in colorOptions" :key="color" type="button" :class="[
          'w-8 h-8 rounded-full transition-all cursor-pointer',
          form.color === color
            ? 'border-info-hover scale-110 border-3'
            : 'border-muted hover:border-muted/50 hover:border-3'
        ]" :style="{ backgroundColor: color }" @click="form.color = color"></button>
      </div>
      <input v-model="form.color" type="color" class="mt-2 w-full h-10 rounded border border-secondary" />
      <div v-if="errors.color" class="mt-1 text-sm text-error-text">
        {{ errors.color }}
      </div>
    </div>

    <!-- 账户描述 -->
    <div>
      <label class="block text-sm font-medium text-text-muted mb-1">账户描述</label>
      <textarea v-model="form.description" rows="3"
        class="block w-full border border-secondary rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-info-bg focus:border-info-bg"
        placeholder="请输入账户描述（可选）"></textarea>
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
  </form>
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import type { Account, AccountFormType } from '@/types'
import { ACCOUNT_TYPES, CHART_COLORS } from '@/utils/constants'
import { isValidAmount } from '@/utils'
import BaseInput from './BaseInput.vue'
import BaseButton from './BaseButton.vue'
import { iconMap, IconType } from './icon'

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
