<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 页面头部 -->
    <div class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center space-x-4">
            <button 
              @click="$router.back()" 
              class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 class="text-xl font-semibold text-gray-900">分类管理</h1>
              <p class="text-sm text-gray-500">管理您的收支分类</p>
            </div>
          </div>
          
          <BaseButton type="primary" @click="showAddCategoryModal = true">
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加分类
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- 分类类型切换 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">分类列表</h2>
          <div class="flex space-x-2">
            <button
              v-for="type in categoryTypes"
              :key="type.value"
              :class="[
                'px-4 py-2 text-sm rounded-lg transition-colors',
                activeCategoryType === type.value
                  ? 'bg-blue-100 text-blue-700 font-medium'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              ]"
              @click="activeCategoryType = type.value"
            >
              {{ type.label }}
            </button>
          </div>
        </div>

        <!-- 分类统计概览 -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-2xl font-bold text-gray-900">{{ currentCategoriesCount }}</div>
            <div class="text-sm text-gray-500">{{ activeCategoryType === 'expense' ? '支出' : '收入' }}分类数量</div>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-2xl font-bold text-blue-600">{{ parentCategoriesCount }}</div>
            <div class="text-sm text-gray-500">一级分类</div>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-2xl font-bold text-green-600">{{ childCategoriesCount }}</div>
            <div class="text-sm text-gray-500">二级分类</div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="categoryStore.loading" class="flex justify-center py-8">
          <LoadingSpinner />
        </div>

        <!-- 分类列表 -->
        <div v-else-if="currentCategories.length > 0" class="space-y-4">
          <div 
            v-for="category in parentCategories" 
            :key="category.id"
            class="border border-gray-200 rounded-lg"
          >
            <!-- 一级分类 -->
            <div class="p-4 bg-white">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div 
                    class="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg"
                    :style="{ backgroundColor: category.color }"
                  >
                    {{ category.icon }}
                  </div>
                  <div>
                    <h3 class="text-base font-medium text-gray-900">{{ category.name }}</h3>
                    <div class="flex items-center space-x-2 mt-1">
                      <span 
                        :class="[
                          'px-2 py-0.5 text-xs rounded-full',
                          category.type === 'expense' 
                            ? 'bg-red-100 text-red-800' 
                            : 'bg-green-100 text-green-800'
                        ]"
                      >
                        {{ category.type === 'expense' ? '支出' : '收入' }}
                      </span>
                      <span class="text-xs text-gray-500">
                        一级分类
                      </span>
                      <span v-if="category.children && category.children.length > 0" class="text-xs text-gray-500">
                        {{ category.children.length }} 个子分类
                      </span>
                    </div>
                  </div>
                </div>

                <!-- 操作按钮 -->
                <div class="flex items-center space-x-2">
                  <BaseButton 
                    type="secondary" 
                    size="sm"
                    @click="handleAddSubCategory(category)"
                  >
                    添加子分类
                  </BaseButton>
                  <BaseButton 
                    type="secondary" 
                    size="sm"
                    @click="handleViewCategoryStats(category)"
                  >
                    统计
                  </BaseButton>
                  <BaseButton 
                    type="secondary" 
                    size="sm"
                    @click="handleViewCategoryBills(category)"
                  >
                    查看账单
                  </BaseButton>
                  <div class="relative">
                    <BaseButton 
                      type="secondary" 
                      size="sm"
                      @click="toggleCategoryMenu(category.id)"
                    >
                      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                      </svg>
                    </BaseButton>
                    
                    <!-- 下拉菜单 -->
                    <div 
                      v-if="activeMenuCategoryId === category.id"
                      class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10"
                    >
                      <div class="py-1">
                        <button
                          class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          @click="handleEditCategory(category)"
                        >
                          编辑分类
                        </button>
                        <button
                          class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          @click="handleTransferBills(category)"
                        >
                          转移账单
                        </button>
                        <button
                          class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                          @click="handleDeleteCategory(category)"
                        >
                          删除分类
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 二级分类 -->
            <div v-if="category.children && category.children.length > 0" class="border-t border-gray-200">
              <div 
                v-for="child in category.children" 
                :key="child.id"
                class="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div class="flex items-center space-x-3 ml-6">
                  <div 
                    class="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                    :style="{ backgroundColor: child.color }"
                  >
                    {{ child.icon }}
                  </div>
                  <div>
                    <h4 class="text-sm font-medium text-gray-900">{{ child.name }}</h4>
                    <span class="text-xs text-gray-500">二级分类</span>
                  </div>
                </div>

                <!-- 子分类操作按钮 -->
                <div class="flex items-center space-x-2">
                  <BaseButton 
                    type="secondary" 
                    size="sm"
                    @click="handleViewCategoryStats(child)"
                  >
                    统计
                  </BaseButton>
                  <BaseButton 
                    type="secondary" 
                    size="sm"
                    @click="handleViewCategoryBills(child)"
                  >
                    查看账单
                  </BaseButton>
                  <div class="relative">
                    <BaseButton 
                      type="secondary" 
                      size="sm"
                      @click="toggleCategoryMenu(child.id)"
                    >
                      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                      </svg>
                    </BaseButton>
                    
                    <!-- 子分类下拉菜单 -->
                    <div 
                      v-if="activeMenuCategoryId === child.id"
                      class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10"
                    >
                      <div class="py-1">
                        <button
                          class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          @click="handleEditCategory(child)"
                        >
                          编辑分类
                        </button>
                        <button
                          class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          @click="handleTransferBills(child)"
                        >
                          转移账单
                        </button>
                        <button
                          class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                          @click="handleDeleteCategory(child)"
                        >
                          删除分类
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">暂无分类</h3>
          <p class="mt-1 text-sm text-gray-500">
            点击上方"添加分类"按钮创建第一个{{ activeCategoryType === 'expense' ? '支出' : '收入' }}分类
          </p>
        </div>
      </div>
    </div>

    <!-- 添加/编辑分类模态框 -->
    <BaseModal v-model="showAddCategoryModal" :title="editingCategory ? '编辑分类' : '添加分类'" size="md">
      <form @submit.prevent="handleSubmitCategory" class="space-y-4">
        <BaseInput 
          v-model="categoryForm.name" 
          label="分类名称" 
          placeholder="请输入分类名称" 
          required 
          :error="categoryFormErrors.name"
        />

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">分类类型</label>
          <div class="flex space-x-4">
            <label class="flex items-center">
              <input 
                v-model="categoryForm.type" 
                type="radio" 
                value="expense" 
                class="mr-2"
                :disabled="!!editingCategory"
              />
              <span>支出</span>
            </label>
            <label class="flex items-center">
              <input 
                v-model="categoryForm.type" 
                type="radio" 
                value="income" 
                class="mr-2"
                :disabled="!!editingCategory"
              />
              <span>收入</span>
            </label>
          </div>
        </div>

        <div v-if="parentCategoryId">
          <label class="block text-sm font-medium text-gray-700 mb-2">父分类</label>
          <div class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
              :style="{ backgroundColor: parentCategory?.color }"
            >
              {{ parentCategory?.icon }}
            </div>
            <span class="text-sm text-gray-900">{{ parentCategory?.name }}</span>
          </div>
        </div>

        <BaseInput 
          v-model="categoryForm.icon" 
          label="分类图标" 
          placeholder="请输入图标字符（如：🍔）" 
          required 
          :error="categoryFormErrors.icon"
        />

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">分类颜色</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="color in colorOptions"
              :key="color"
              type="button"
              :class="[
                'w-8 h-8 rounded-full border-2 transition-all',
                categoryForm.color === color
                  ? 'border-gray-900 scale-110'
                  : 'border-gray-300 hover:border-gray-400'
              ]"
              :style="{ backgroundColor: color }"
              @click="categoryForm.color = color"
            />
          </div>
          <input 
            v-model="categoryForm.color" 
            type="color" 
            class="mt-2 w-full h-10 rounded border border-gray-300"
          />
        </div>

        <div class="flex justify-end space-x-3 pt-4">
          <BaseButton type="secondary" @click="closeCategoryModal">
            取消
          </BaseButton>
          <BaseButton type="primary" html-type="submit" :loading="categorySubmitting">
            {{ editingCategory ? '保存' : '创建' }}
          </BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- 转移账单模态框 -->
    <BaseModal v-model="showTransferModal" title="转移账单" size="md">
      <div class="space-y-4">
        <div class="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <div class="flex items-center space-x-2 mb-2">
            <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span class="text-sm font-medium text-yellow-800">注意</span>
          </div>
          <p class="text-sm text-yellow-700">
            此操作将把分类"{{ transferFromCategory?.name }}"下的所有账单转移到目标分类。转移后无法撤销，请谨慎操作。
          </p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">源分类</label>
          <div class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
              :style="{ backgroundColor: transferFromCategory?.color }"
            >
              {{ transferFromCategory?.icon }}
            </div>
            <span class="text-sm text-gray-900">{{ transferFromCategory?.name }}</span>
            <span 
              :class="[
                'px-2 py-0.5 text-xs rounded-full',
                transferFromCategory?.type === 'expense' 
                  ? 'bg-red-100 text-red-800' 
                  : 'bg-green-100 text-green-800'
              ]"
            >
              {{ transferFromCategory?.type === 'expense' ? '支出' : '收入' }}
            </span>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">目标分类</label>
          <select 
            v-model="transferToCategoryId" 
            class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">请选择目标分类</option>
            <optgroup 
              v-for="parentCat in availableTransferCategories" 
              :key="parentCat.id" 
              :label="parentCat.name"
            >
              <option :value="parentCat.id">{{ parentCat.name }}</option>
              <option 
                v-for="child in parentCat.children" 
                :key="child.id" 
                :value="child.id"
              >
                {{ parentCat.name }} > {{ child.name }}
              </option>
            </optgroup>
          </select>
          <div v-if="transferFormErrors.toCategoryId" class="mt-1 text-sm text-red-600">
            {{ transferFormErrors.toCategoryId }}
          </div>
        </div>

        <div v-if="transferToCategoryId" class="p-3 bg-blue-50 rounded-lg">
          <div class="flex items-center space-x-2 mb-2">
            <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span class="text-sm font-medium text-blue-800">转移预览</span>
          </div>
          <p class="text-sm text-blue-700">
            将要转移 <strong>{{ transferFromCategory?.name }}</strong> 分类下的所有账单到 <strong>{{ selectedTransferCategory?.name }}</strong>
          </p>
        </div>

        <div class="flex justify-end space-x-3 pt-4">
          <BaseButton type="secondary" @click="closeTransferModal">
            取消
          </BaseButton>
          <BaseButton 
            type="danger" 
            :loading="transferSubmitting"
            :disabled="!transferToCategoryId"
            @click="handleConfirmTransfer"
          >
            确认转移
          </BaseButton>
        </div>
      </div>
    </BaseModal>

    <!-- 分类统计模态框 -->
    <BaseModal v-model="showStatsModal" title="分类统计" size="lg">
      <div v-if="categoryStats" class="space-y-6">
        <!-- 统计概览 -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-blue-50 rounded-lg p-4">
            <div class="text-2xl font-bold text-blue-600">{{ formatAmount(categoryStats.totalAmount) }}</div>
            <div class="text-sm text-gray-500">总金额</div>
          </div>
          <div class="bg-green-50 rounded-lg p-4">
            <div class="text-2xl font-bold text-green-600">{{ categoryStats.billCount }}</div>
            <div class="text-sm text-gray-500">账单数量</div>
          </div>
          <div class="bg-purple-50 rounded-lg p-4">
            <div class="text-2xl font-bold text-purple-600">{{ categoryStats.childrenStats?.length || 0 }}</div>
            <div class="text-sm text-gray-500">子分类数量</div>
          </div>
        </div>

        <!-- 子分类统计 -->
        <div v-if="categoryStats.childrenStats && categoryStats.childrenStats.length > 0">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">子分类统计</h3>
          <div class="space-y-2">
            <div 
              v-for="childStat in categoryStats.childrenStats" 
              :key="childStat.categoryId"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div>
                <span class="font-medium text-gray-900">{{ childStat.categoryName }}</span>
                <span class="text-sm text-gray-500 ml-2">{{ childStat.billCount }} 笔账单</span>
              </div>
              <span class="font-semibold text-gray-900">{{ formatAmount(childStat.amount) }}</span>
            </div>
          </div>
        </div>

        <!-- 最近账单 -->
        <div v-if="categoryStats.recentBills && categoryStats.recentBills.length > 0">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">最近账单</h3>
          <div class="space-y-2 max-h-64 overflow-y-auto">
            <div 
              v-for="bill in categoryStats.recentBills" 
              :key="bill.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div>
                <div class="font-medium text-gray-900">{{ bill.description || '无备注' }}</div>
                <div class="text-sm text-gray-500">{{ formatDate(bill.date) }}</div>
              </div>
              <span 
                :class="[
                  'font-semibold',
                  bill.type === 'expense' ? 'text-red-600' : 'text-green-600'
                ]"
              >
                {{ bill.type === 'expense' ? '-' : '+' }}{{ formatAmount(bill.amount) }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex justify-end">
          <BaseButton type="secondary" @click="showStatsModal = false">
            关闭
          </BaseButton>
        </div>
      </div>

      <div v-else class="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCategoryStore } from '@/stores/category'
import * as categoryApi from '@/api/category'
import type { Category, CategoryForm } from '@/types'
import { formatAmount, formatDate } from '@/utils'

import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BaseModal from '@/components/BaseModal.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const router = useRouter()
const categoryStore = useCategoryStore()

// 页面状态
const activeCategoryType = ref<'expense' | 'income'>('expense')
const activeMenuCategoryId = ref<string | null>(null)

// 模态框状态
const showAddCategoryModal = ref(false)
const showTransferModal = ref(false)
const showStatsModal = ref(false)
const categorySubmitting = ref(false)
const transferSubmitting = ref(false)
const editingCategory = ref<Category | null>(null)
const parentCategoryId = ref<string | null>(null)

// 转移账单相关状态
const transferFromCategory = ref<Category | null>(null)
const transferToCategoryId = ref<string>('')
const transferFormErrors = ref<{ toCategoryId?: string }>({})

// 统计相关状态
const categoryStats = ref<{
  category: Category
  totalAmount: number
  billCount: number
  childrenStats?: Array<{
    categoryId: string
    categoryName: string
    amount: number
    billCount: number
  }>
  recentBills: any[]
} | null>(null)

// 表单数据
const categoryForm = ref<CategoryForm>({
  name: '',
  type: 'expense',
  icon: '',
  color: '#FF5722'
})

const categoryFormErrors = ref<Partial<Record<keyof CategoryForm, string>>>({})

// 分类类型选项
const categoryTypes = [
  { value: 'expense', label: '支出分类' },
  { value: 'income', label: '收入分类' }
] as const

// 颜色选项
const colorOptions = [
  '#FF5722', '#F44336', '#E91E63', '#9C27B0', '#673AB7',
  '#3F51B5', '#2196F3', '#03A9F4', '#00BCD4', '#009688',
  '#4CAF50', '#8BC34A', '#CDDC39', '#FFEB3B', '#FFC107',
  '#FF9800', '#FF5722', '#795548', '#9E9E9E', '#607D8B'
]

// 计算属性
const currentCategories = computed(() => {
  console.log('currentCategories计算:', {
    storeCategories: categoryStore.categories,
    activeType: activeCategoryType.value,
    storeLoading: categoryStore.loading
  })
  
  // 确保categories已经加载且是数组
  if (!Array.isArray(categoryStore.categories)) {
    console.warn('categories不是数组:', categoryStore.categories)
    return []
  }
  
  const filtered = categoryStore.categories.filter(cat => {
    console.log('分类项:', cat, '类型匹配:', cat.type === activeCategoryType.value)
    return cat.type === activeCategoryType.value
  })
  
  console.log('过滤结果:', filtered)
  return filtered
})

const parentCategories = computed(() => {
  const filtered = currentCategories.value.filter(cat => !cat.parentId)
  console.log('父分类计算:', filtered)
  return filtered
})

const currentCategoriesCount = computed(() => currentCategories.value.length)

const parentCategoriesCount = computed(() => parentCategories.value.length)

const childCategoriesCount = computed(() => {
  return currentCategories.value.filter(cat => cat.parentId).length
})

const parentCategory = computed(() => {
  if (!parentCategoryId.value) return null
  return categoryStore.getCategoryById(parentCategoryId.value)
})

// 可转移的目标分类（排除当前分类）
const availableTransferCategories = computed(() => {
  if (!transferFromCategory.value) return []
  
  return categoryStore.categories
    .filter(cat => 
      cat.type === transferFromCategory.value!.type && 
      cat.id !== transferFromCategory.value!.id &&
      cat.id !== transferFromCategory.value!.parentId &&
      cat.parentId !== transferFromCategory.value!.id
    )
    .filter(cat => !cat.parentId) // 只显示一级分类作为分组
    .map(parent => ({
      ...parent,
      children: categoryStore.categories.filter(child => 
        child.parentId === parent.id &&
        child.id !== transferFromCategory.value!.id
      )
    }))
})

const selectedTransferCategory = computed(() => {
  if (!transferToCategoryId.value) return null
  return categoryStore.getCategoryById(transferToCategoryId.value)
})

// 初始化
onMounted(async () => {
  console.log('组件挂载，开始获取分类数据')
  try {
    await categoryStore.fetchCategories()
    console.log('分类数据获取完成:', categoryStore.categories)
  } catch (error) {
    console.error('获取分类数据失败:', error)
  }
  
  // 点击外部关闭菜单
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

// 监听分类类型切换
watch(activeCategoryType, (newType, oldType) => {
  console.log('分类类型切换:', { from: oldType, to: newType })
  console.log('当前分类数据:', categoryStore.categories)
})

// 监听categoryStore.categories的变化
watch(
  () => categoryStore.categories,
  (newCategories, oldCategories) => {
    console.log('categoryStore.categories数据变化:', {
      old: oldCategories?.length,
      new: newCategories?.length,
      data: newCategories
    })
  },
  { deep: true, immediate: true }
)

// 方法
function handleClickOutside(event: Event) {
  const target = event.target as HTMLElement
  if (!target.closest('.relative')) {
    activeMenuCategoryId.value = null
  }
}

function toggleCategoryMenu(categoryId: string) {
  activeMenuCategoryId.value = activeMenuCategoryId.value === categoryId ? null : categoryId
}

function handleAddSubCategory(parentCategory: Category) {
  parentCategoryId.value = parentCategory.id
  categoryForm.value = {
    name: '',
    type: parentCategory.type,
    icon: '',
    color: '#FF5722',
    parentId: parentCategory.id
  }
  showAddCategoryModal.value = true
  activeMenuCategoryId.value = null
}

function handleEditCategory(category: Category) {
  editingCategory.value = category
  categoryForm.value = {
    name: category.name,
    type: category.type,
    icon: category.icon,
    color: category.color,
    parentId: category.parentId
  }
  parentCategoryId.value = category.parentId || null
  showAddCategoryModal.value = true
  activeMenuCategoryId.value = null
}

function handleViewCategoryBills(category: Category) {
  // 跳转到首页并筛选该分类的账单
  router.push({
    path: '/',
    query: { categoryId: category.id }
  })
}

async function handleViewCategoryStats(category: Category) {
  try {
    showStatsModal.value = true
    categoryStats.value = null
    activeMenuCategoryId.value = null
    
    const stats = await categoryApi.getCategoryStatDetail(category.id)
    categoryStats.value = stats
  } catch (error) {
    console.error('获取分类统计失败:', error)
    alert('获取统计信息失败，请重试')
    showStatsModal.value = false
  }
}

function handleTransferBills(category: Category) {
  transferFromCategory.value = category
  transferToCategoryId.value = ''
  transferFormErrors.value = {}
  showTransferModal.value = true
  activeMenuCategoryId.value = null
}

async function handleConfirmTransfer() {
  if (!transferFromCategory.value || !transferToCategoryId.value) {
    transferFormErrors.value.toCategoryId = '请选择目标分类'
    return
  }

  transferSubmitting.value = true
  try {
    const result = await categoryApi.transferCategoryBills(
      transferFromCategory.value.id,
      transferToCategoryId.value
    )
    
    alert(`成功转移 ${result.transferCount} 笔账单`)
    closeTransferModal()
    
    // 刷新分类数据
    await categoryStore.fetchCategories()
  } catch (error) {
    console.error('转移账单失败:', error)
    alert('转移失败，请重试')
  } finally {
    transferSubmitting.value = false
  }
}

function closeTransferModal() {
  showTransferModal.value = false
  transferFromCategory.value = null
  transferToCategoryId.value = ''
  transferFormErrors.value = {}
}

async function handleDeleteCategory(category: Category) {
  const hasChildren = category.children && category.children.length > 0
  const confirmText = hasChildren 
    ? `确定要删除分类"${category.name}"吗？删除后其 ${category.children?.length} 个子分类也将被删除。`
    : `确定要删除分类"${category.name}"吗？`
  
  if (!confirm(confirmText)) {
    return
  }

  try {
    await categoryStore.deleteCategory(category.id)
    activeMenuCategoryId.value = null
  } catch (error) {
    console.error('删除分类失败:', error)
    alert('删除失败，请重试')
  }
}

function validateForm(): boolean {
  categoryFormErrors.value = {}
  
  if (!categoryForm.value.name.trim()) {
    categoryFormErrors.value.name = '请输入分类名称'
    return false
  }
  
  if (!categoryForm.value.icon.trim()) {
    categoryFormErrors.value.icon = '请输入分类图标'
    return false
  }
  
  return true
}

async function handleSubmitCategory() {
  if (!validateForm()) return

  categorySubmitting.value = true
  try {
    if (editingCategory.value) {
      console.log('更新分类:', editingCategory.value.id, categoryForm.value)
      await categoryStore.updateCategory(editingCategory.value.id, categoryForm.value)
    } else {
      console.log('创建新分类:', categoryForm.value)
      await categoryStore.createCategory(categoryForm.value)
    }
    console.log('分类操作成功，当前分类数据:', categoryStore.categories)
    closeCategoryModal()
  } catch (error) {
    console.error('保存分类失败:', error)
    alert('保存失败，请重试')
  } finally {
    categorySubmitting.value = false
  }
}

function closeCategoryModal() {
  showAddCategoryModal.value = false
  editingCategory.value = null
  parentCategoryId.value = null
  categoryForm.value = {
    name: '',
    type: 'expense',
    icon: '',
    color: '#FF5722'
  }
  categoryFormErrors.value = {}
}
</script>