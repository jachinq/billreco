<template>
  <!-- 账户详情模态框 -->
  <BaseModal title="账户详情" size="lg" :model-value="modelValue" :closable="closable" :close-on-backdrop="closeOnBackdrop"
    @update:model-value="handleClose" @close="handleClose">
    <div v-if="account" class="space-y-6">
      <!-- 账户基本信息 -->
      <div class="text-center">
        <div class="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-text-secondary"
          :style="{ backgroundColor: account.color }">
          <component :is="iconMap[account.account_type as IconType]" class="w-8 h-8" />
        </div>
        <h3 class="text-xl font-semibold text-text-secondary">{{ account.name }}</h3>
        <p class="text-text-muted">{{ getAccountTypeName(account.account_type) }}</p>
        <div class="text-3xl font-bold text-text-secondary mt-2">
          {{ formatAmount(account.balance) }}
        </div>
      </div>

      <!-- 账户信息 -->
      <div class="grid grid-cols-2 gap-4 text-sm">
        <div class="text-center">
          <span class="text-text-muted">创建时间</span>
          <div class="font-medium">{{ formatDate(account.created_at) }}</div>
        </div>
        <div class="text-center">
          <span class="text-text-muted">最后更新</span>
          <div class="font-medium">{{ formatDate(account.updated_at) }}</div>
        </div>
      </div>

      <!-- 描述 -->
      <div v-if="account.description" class="text-center">
        <span class="text-text-muted text-sm">描述</span>
        <p class="mt-1">{{ account.description }}</p>
      </div>

      <!-- 操作按钮 -->
      <div class="flex justify-end space-x-3 pt-4 border-t border-muted">
        <BaseButton type="secondary" @click="handleClose">
          关闭
        </BaseButton>
        <BaseButton type="secondary" @click="handleViewFlows">
          查看流水
        </BaseButton>
        <BaseButton type="primary" @click="handleEdit">
          编辑
        </BaseButton>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { iconMap, IconType } from './icon';
import { Account } from '@/types';
import { formatAmount, formatDate, getAccountTypeName } from '@/utils';
import BaseModal from './BaseModal.vue';
import BaseButton from './BaseButton.vue';

interface Props {
  modelValue: boolean
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  closable?: boolean
  closeOnBackdrop?: boolean
  account: Account | undefined
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  closable: true,
  closeOnBackdrop: true,
  account: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: [],
  edit: [account: Account | undefined]
}>()

const router = useRouter()

function handleClose() {
  emit('update:modelValue', false)
  emit('close')
}

function handleViewFlows() {
  if (!props.account) return
  const accountId = props.account.id
  handleClose()
  router.push({ path: '/flows', query: { accountId: String(accountId) } })
}

function handleEdit() {
  emit('edit', props.account)
  handleClose()
}


</script>