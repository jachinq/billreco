<template>
  <div class="flex gap-4 flex-col">
    <!-- 类型选择 -->
    <div>
      <label class="block text-sm font-medium text-text-secondary mb-2">账单类型</label>
      <div class="grid grid-cols-3 gap-3">
        <button v-for="type in BILL_TYPES" :key="type.value" type="button" :class="[
          'p-1 border rounded-lg text-sm font-medium transition-colors cursor-pointer',
          bill_type === type.value
            ? 'border-info-border bg-info-bg text-info-text'
            : 'border-secondary bg-primary text-text-secondary hover:bg-muted'
        ]" @click="bill_type = (type.value as any)">
          <span class="mr-1">{{ type.icon }}</span>
          <span>{{ type.label }}</span>
        </button>
      </div class="grid grid-cols-3 gap-3">
    </div>

    <!-- 空状态 -->
    <div v-if="filteredTemplates.length === 0" class="px-3 py-4 text-center">
      <div class="text-sm text-text-muted">
        {{ searchKeyword ? '没有找到匹配的模板' : '暂无模板' }}
      </div>
      <button v-if="!searchKeyword" type="button" class="mt-2 text-sm text-info-text hover:text-info-text/80"
        @click="$router.push('/template-manage')">
        创建新模板
      </button>
    </div>

    <!-- 模板列表 -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6  gap-2">
      <button v-for="template in filteredTemplates" :key="template.id" type="button"
        class="w-full text-left px-3 py-2 hover:bg-muted focus:bg-muted focus:outline-none border border-card-secondary rounded-md"
        @click="handleSelect(template)">
        <div class="flex flex-col">
          <div class="flex justify-between">
            <div>
              <CategoryIcon :category="template.category" size="md" />
              <span v-if="template.category" class="text-xs text-text-muted">
                {{ template.category.name }}
              </span>
            </div>

            <div class="flex items-start justify-center flex-col">
              <div class="flex items-center space-x-2 mt-1">
                <span class="text-sm font-medium text-text-primary">{{ template.name }}</span>
                <span v-if="template.amount" class="text-xs text-text-muted">
                  ¥{{ formatAmount(template.amount) }}
                </span>
              </div>
              <div>
                <span v-if="template.account">
                  <span class="text-xs text-text-muted">{{ template.account.name }}</span>
                </span>
              </div>
            </div>
          </div>

          <div v-if="template.description" class="text-xs text-text-muted mt-1 line-clamp-1">
            {{ template.description }}
          </div>
        </div>
      </button>
    </div>


  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useTemplateStore } from '@/stores/template'
import type { Template } from '@/types'
import { BILL_TYPES } from '@/utils/constants'
import CategoryIcon from './CategoryIcon.vue'
import { formatAmount } from '@/utils'

interface Props {
  modelValue?: Template | null
  label?: string
  placeholder?: string
  required?: boolean
  billType: 'expense' | 'income' | 'transfer'
  showDetails?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请选择模板',
  required: false,
  billType: 'expense',
  showDetails: true
})

const emit = defineEmits<{
  'update:modelValue': [value: Template | null]
  'create-template': []
}>()

const templateStore = useTemplateStore()

// 响应式数据
const showDropdown = ref(true)
const searchKeyword = ref('')
const bill_type = ref(props.billType)

// 过滤后的模板列表
const filteredTemplates = computed(filterTemplates)
function filterTemplates() {
  // 按指定的账单类型筛选
  return templateStore.allTemplates.filter(template => template.bill_type === bill_type.value)
}

// 生命周期
onMounted(async () => {
  await templateStore.fetchAllTemplates()
})

// 监听账单类型变化，重置筛选
watch(() => bill_type, (_) => {
  // 按指定的账单类型筛选
  filterTemplates()
})

// 选择模板
function handleSelect(template: Template | null) {
  emit('update:modelValue', template)
  showDropdown.value = false
  searchKeyword.value = ''
}

// 点击外部关闭下拉列表
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement
  if (!target.closest('.relative')) {
    showDropdown.value = false
  }
})
</script>
