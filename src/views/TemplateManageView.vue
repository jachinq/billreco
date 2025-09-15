<template>
  <div class="min-h-screen bg-background">
    <!-- 页面头部 -->
    <div class="bg-primary shadow-sm border-b border-secondary">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center space-x-4">
            <button @click="$router.back()" class="p-2 rounded-lg hover:bg-muted transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 class="text-xl font-semibold text-text-primary">模板管理</h1>
              <p class="text-sm text-text-secondary">管理您的账单模板</p>
            </div>
          </div>

          <BaseButton type="primary" @click="handleEditTemplate(null)" size="sm">
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加模板
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- 模板类型切换和搜索 -->
      <div class="bg-primary rounded-lg shadow-sm border border-secondary p-6 mb-6">
        <div class="flex items-center justify-between mb-4 sm:flex-col">
          <!-- <h2 class="text-lg font-semibold text-text-secondary">模板列表</h2> -->
          <div class="flex items-center space-x-4">
            
            <BaseInput v-model="searchKeyword" @input="handleSearch" placeholder="搜索模板" />

            <!-- 类型筛选 -->
            <div class="flex space-x-2">
              <button
                v-for="type in templateTypes"
                :key="type.value"
                :class="[
                  'px-4 py-2 text-sm rounded-lg transition-colors cursor-pointer',
                  activeTemplateType === type.value
                    ? 'bg-info-bg text-info-text font-medium'
                    : 'text-text-secondary hover:text-text-muted hover:bg-info-hover/25'
                ]"
                @click="activeTemplateType = (type.value as any)"
              >
                {{ type.icon }} {{ type.label }}
              </button>
            </div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="templateStore.loading" class="flex justify-center py-8">
          <LoadingSpinner />
        </div>

        <!-- 模板列表 -->
        <div v-else-if="filteredTemplates?.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="template in filteredTemplates"
            :key="template.id"
            class="bg-card-primary border border-card-secondary rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <!-- 模板头部 -->
            <div class="flex items-start justify-between mb-3">
              <div class="flex-1">
                <h3 class="text-base font-medium text-text-primary mb-1">{{ template.name }}</h3>
                <p v-if="template.description" class="text-sm text-text-muted line-clamp-2">{{ template.description }}</p>
              </div>
              <div class="relative ml-2">
                <BaseButton type="secondary" size="sm" @click="toggleTemplateMenu(template.id)">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                  </svg>
                </BaseButton>

                <!-- 下拉菜单 -->
                <div
                  v-if="activeMenuTemplateId === template.id"
                  class="absolute right-0 mt-2 w-48 bg-primary rounded-lg shadow-lg border border-secondary z-10"
                >
                  <div class="py-1">
                    <button 
                      class="block w-full text-left px-4 py-2 text-sm text-text-muted hover:bg-text-muted/50"
                      @click="handleEditTemplate(template)"
                    >
                      编辑模板
                    </button>
                    <!-- <button 
                      class="block w-full text-left px-4 py-2 text-sm text-text-muted hover:bg-text-muted/50"
                      @click="handleUseTemplate(template)"
                    >
                      使用模板
                    </button> -->
                    <button 
                      class="block w-full text-left px-4 py-2 text-sm text-error-text hover:bg-error-bg/50"
                      @click="handleDeleteTemplate(template)"
                    >
                      删除模板
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 模板内容 -->
            <div class="space-y-2">
              <!-- 账单类型 -->
              <div class="flex items-center justify-between">
                <span class="text-sm text-text-muted">类型</span>
                <div :class="[
                  'flex items-center justify-center rounded-full px-2 py-0.5 text-xs',
                  template.bill_type === 'expense' ? 'bg-error-bg text-error-text' :
                  template.bill_type === 'income' ? 'bg-success-bg text-success-text' :
                  'bg-info-bg text-info-text'
                ]">
                  {{ getTemplateTypeLabel(template.bill_type) }}
                </div>
              </div>

              <!-- 金额 -->
              <div v-if="template.amount" class="flex items-center justify-between">
                <span class="text-sm text-text-muted">金额</span>
                <span class="text-sm font-medium text-text-primary">¥{{ formatAmount(template.amount) }}</span>
              </div>

              <!-- 分类 -->
              <div v-if="template.category" class="flex items-center justify-between">
                <span class="text-sm text-text-muted">分类</span>
                <div class="flex items-center space-x-1">
                  <CategoryIcon :category="template.category" size="sm"/>
                  <span class="text-sm text-text-primary">{{ template.category.name }}</span>
                </div>
              </div>

              <!-- 账户 -->
              <div v-if="template.account" class="flex items-center justify-between">
                <span class="text-sm text-text-muted">{{ template.bill_type === 'transfer' ? '转出账户' : '账户' }}</span>
                <span class="text-sm text-text-primary">{{ template.account.name }}</span>
              </div>

              <!-- 转入账户 -->
              <div v-if="template.target_account" class="flex items-center justify-between">
                <span class="text-sm text-text-muted">转入账户</span>
                <span class="text-sm text-text-primary">{{ template.target_account.name }}</span>
              </div>
            </div>

            <!-- 操作按钮 -->
            <!-- <div class="flex space-x-2 mt-4">
              <BaseButton type="primary" size="sm" @click="handleUseTemplate(template)" class="flex-1">
                使用模板
              </BaseButton>
              <BaseButton type="secondary" size="sm" @click="handleEditTemplate(template)">
                编辑
              </BaseButton>
            </div> -->
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-text-secondary">
            {{ searchKeyword ? '没有找到匹配的模板' : '暂无模板' }}
          </h3>
          <p class="mt-1 text-sm text-text-muted">
            {{ searchKeyword ? '尝试使用其他关键词搜索' : '点击上方"添加模板"按钮创建第一个模板' }}
          </p>
        </div>
        
      </div>
    </div>

    <!-- 添加/编辑模板模态框 -->
    <BaseModal v-model="showAddTemplateModal" :title="editingTemplate ? '编辑模板' : '添加模板'" size="lg">
      <TemplateForm
        :template="editingTemplate"
        :loading="templateFormLoading"
        :error="errorMessage"
        @submit="handleSubmitTemplate"
        @cancel="handleCancelTemplate"
      />
    </BaseModal>

    <!-- 确认删除模态框 -->
    <ConfirmDialog
      v-model="showDeleteConfirm"
      title="删除模板"
      :message="`确定要删除模板 ${deleteTemplateData?.name} 吗？此操作无法撤销。`"
      confirm-text="删除"
      cancel-text="取消"
      type="danger"
      @confirm="confirmDeleteTemplate"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTemplateStore } from '@/stores/template'
import { useCategoryStore } from '@/stores/category'
import { useAccountStore } from '@/stores/account'
import type { Template } from '@/types'
import BaseButton from '@/components/BaseButton.vue'
import BaseInput from '@/components/BaseInput.vue'
import BaseModal from '@/components/BaseModal.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import CategoryIcon from '@/components/CategoryIcon.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import TemplateForm from '@/components/TemplateForm.vue'

const templateStore = useTemplateStore()
const categoryStore = useCategoryStore()
const accountStore = useAccountStore()

// 响应式数据
const searchKeyword = ref('')
const activeTemplateType = ref<'all' | 'expense' | 'income' | 'transfer'>('all')
const activeMenuTemplateId = ref<string | null>(null)
const showAddTemplateModal = ref(false)
const editingTemplate = ref<Template | null>(null)
const templateFormLoading = ref(false)
const showDeleteConfirm = ref(false)
const deleteTemplateData = ref<Template | null>(null)

// 模板类型选项
const templateTypes = [
  { value: 'all', label: '全部', icon: '📋' },
  { value: 'expense', label: '支出', icon: '💰' },
  { value: 'income', label: '收入', icon: '💵' },
  { value: 'transfer', label: '转账', icon: '🔄' }
]

// 过滤后的模板列表
const filteredTemplates = computed(handleSearch)

function handleSearch() {
  let templates = templateStore.allTemplates

  // 按类型筛选
  if (activeTemplateType.value !== 'all') {
    templates = templates.filter(template => template.bill_type === activeTemplateType.value)
  }

  if (searchKeyword.value) {
    templates = templates.filter(template => template.name.includes(searchKeyword.value))
  }

  return templates
}

// 页面初始化
onMounted(async () => {
  await Promise.all([
    templateStore.fetchAllTemplates(),
    categoryStore.fetchCategories(),
    accountStore.fetchAccounts()
  ])
})

// 监听类型切换
watch(activeTemplateType, () => {
    templateStore.fetchAllTemplates()
})

// 切换模板菜单
function toggleTemplateMenu(templateId: string) {
  activeMenuTemplateId.value = activeMenuTemplateId.value === templateId ? null : templateId
}

// 处理编辑模板
function handleEditTemplate(template: Template | null) {
  editingTemplate.value = template
  showAddTemplateModal.value = true
  activeMenuTemplateId.value = null
  errorMessage.value = ''
}

// 处理使用模板
// function handleUseTemplate(template: Template) {
//   // 跳转到账单创建页面，并携带模板ID参数
//   router.push({
//     name: 'BillCreate',
//     query: { templateId: template.id }
//   })
//   activeMenuTemplateId.value = null
// }

// 处理删除模板
function handleDeleteTemplate(template: Template) {
  deleteTemplateData.value = template
  showDeleteConfirm.value = true
  activeMenuTemplateId.value = null
}

// 确认删除模板
async function confirmDeleteTemplate() {
  if (!deleteTemplateData.value) return
  
  try {
    await templateStore.deleteTemplate(deleteTemplateData.value.id)
    deleteTemplateData.value = null
  } catch (error) {
    console.error('删除模板失败:', error)
  }
}

// 处理模板表单提交
const errorMessage = ref('')
async function handleSubmitTemplate(formData: any) {
  templateFormLoading.value = true
  try {
    if (editingTemplate.value) {
      await templateStore.updateTemplate(editingTemplate.value.id, formData)
    } else {
      await templateStore.createTemplate(formData)
    }
    handleCancelTemplate()
  } catch (error: any) {
    console.error('保存模板失败:', error)
    errorMessage.value = error.toString()
  } finally {
    templateFormLoading.value = false
  }
}

// 取消模板表单
function handleCancelTemplate() {
  showAddTemplateModal.value = false
  editingTemplate.value = null
}

// 工具函数
function getTemplateTypeLabel(type: string) {
  const typeMap = {
    expense: '支出',
    income: '收入',
    transfer: '转账'
  }
  return typeMap[type as keyof typeof typeMap] || type
}

function formatAmount(amount: number) {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 点击外部关闭菜单
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement
  if (!target.closest('.relative')) {
    activeMenuTemplateId.value = null
  }
})
</script>