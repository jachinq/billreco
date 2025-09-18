<template>
  <div class="space-y-4 select-none">
    <!-- 标签 -->
    <label v-if="label" class="block text-sm font-medium text-text-scondary">
      {{ label }}
      <span v-if="required" class="text-error-text">*</span>
      <span class="text-xs text-info-text" @click="router.push('/category-manage')">分类管理</span>
    </label>
    
    <!-- 分类选择容器 -->
    <div class="flex flex-col gap-2">
      <!-- 一级分类选择 -->
      <div class="flex-1">
        <div class="text-xs text-text-muted mb-2">一级分类</div>
        <div class="grid gap-2 grid-cols-5">
          <button
            v-for="category in parentCategories"
            :key="category.id"
            type="button"
            :class="[
              'p-1 border rounded-lg text-sm font-medium transition-colors text-center',
              selectedParentId === category.id
               ? 'border-info-border bg-info-bg text-info-text'
               : 'border-secondary bg-primary text-text-secondary hover:bg-muted'
            ]"
            @click="selectParent(category.id)"
          >
            <div class="text-lg mb-1">{{ category.icon || '图' }}</div>
            <span class="text-xs">{{ category.name }}</span>
          </button>
        </div>
      </div>
      
      <!-- 二级分类选择 -->
      <div class="flex-1" v-if="childCategories.length > 0">
        <div class="text-xs text-gray-500 mb-2">二级分类</div>
        <div class="grid gap-2 grid-cols-5">
          <button
            v-for="category in childCategories"
            :key="category.id"
            type="button"
            :class="[
              'p-1 border rounded-lg text-sm font-medium transition-colors text-center',
              selectedChildId === category.id
                 ? 'border-info-border bg-info-bg text-info-text'
            : 'border-secondary bg-primary text-text-secondary hover:bg-muted'
            ]"
            @click="selectChild(category.id)"
          >
            <div class="text-lg mb-1">{{ category.icon }}</div>
            <div>{{ category.name }}</div>
          </button>
        </div>
        <!-- <div v-else class="text-gray-400 text-sm text-center py-8 border border-gray-200 rounded-lg">
          {{ selectedParentId ? '该分类暂无子分类' : '请先选择一级分类' }}
        </div> -->
      </div>
    </div>
    
    <!-- 当前选择显示 -->
    <div v-if="selectedDisplay" class="flex justify-between text-sm text-text-muted bg-primary rounded p-2">
      已选择：{{ selectedDisplay }}

      <!-- 清空选择按钮 -->
    <div v-if="selectedParentId || selectedChildId" class="flex justify-end">
      <button
        type="button"
        class="text-sm text-text-secondary hover:text-text-muted underline cursor-pointer"
        @click="clearSelection"
      >
        清空选择
      </button>
    </div>
    </div>
    
    
    
    <!-- 错误提示 -->
    <p v-if="error" class="text-sm text-error-text">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useCategoryStore } from '@/stores/category'
import router from '@/router'

interface Props {
  modelValue?: {
    parentId?: string
    childId?: string
  }
  type: 'expense' | 'income'
  label?: string
  required?: boolean
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: { parentId?: string; childId?: string }]
  change: [value: { parentId?: string; childId?: string }]
}>()

const categoryStore = useCategoryStore()

const selectedParentId = ref<string>()
const selectedChildId = ref<string>()

// 获取指定类型的一级分类
const parentCategories = computed(() => {
  const categories = props.type === 'expense' 
    ? categoryStore.expenseCategories 
    : categoryStore.incomeCategories
  
  return categories.filter(cat => !cat.parent_id)
})

// 获取当前选中一级分类的子分类
const childCategories = computed(() => {
  if (!selectedParentId.value) return []
  return categoryStore.categories.filter(cat => cat.parent_id === selectedParentId.value)
})

// 当前选择的显示文本
const selectedDisplay = computed(() => {
  if (!selectedParentId.value) return ''
  
  const parent = categoryStore.getCategoryById(selectedParentId.value)
  if (!parent) return ''
  
  if (selectedChildId.value) {
    const child = categoryStore.getCategoryById(selectedChildId.value)
    return child ? `${parent.name} > ${child.name}` : parent.name
  }
  
  return parent.name
})

// 选择一级分类
function selectParent(parentId: string) {
  if (selectedParentId.value === parentId) {
    // 如果点击的是当前选中的分类，则取消选择
    selectedParentId.value = undefined
    selectedChildId.value = undefined
  } else {
    selectedParentId.value = parentId
    selectedChildId.value = undefined // 重置二级分类选择
  }
  emitChange()
}

// 选择二级分类
function selectChild(childId: string) {
  if (selectedChildId.value === childId) {
    // 如果点击的是当前选中的分类，则取消选择
    selectedChildId.value = undefined
  } else {
    selectedChildId.value = childId
  }
  emitChange()
}

// 清空选择
function clearSelection() {
  selectedParentId.value = undefined
  selectedChildId.value = undefined
  emitChange()
}

// 发出变化事件
function emitChange() {
  const value = {
    parentId: selectedParentId.value,
    childId: selectedChildId.value
  }
  emit('update:modelValue', value)
  emit('change', value)
}

// 监听 modelValue 变化，同步内部状态
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    selectedParentId.value = newValue.parentId
    selectedChildId.value = newValue.childId
  } else {
    selectedParentId.value = undefined
    selectedChildId.value = undefined
  }
}, { immediate: true, deep: true })

// 监听一级分类变化，如果选中的子分类不在新的子分类列表中，清空子分类选择
watch(childCategories, (newChildren) => {
  if (selectedChildId.value && !newChildren.find(cat => cat.id === selectedChildId.value)) {
    selectedChildId.value = undefined
    emitChange()
  }
})

// 组件挂载时获取分类数据
onMounted(() => {
  if (categoryStore.categories.length === 0) {
    categoryStore.fetchCategories()
  }
})
</script>