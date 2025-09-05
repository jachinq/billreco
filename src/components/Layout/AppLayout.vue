<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航栏 -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo 和标题 -->
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-lg">B</span>
            </div>
            <h1 class="text-xl font-semibold text-gray-900">记账助手</h1>
          </div>

          <!-- 右侧用户信息 -->
          <div class="flex items-center space-x-4">
            <!-- 添加账单按钮 -->
            <BaseButton
              type="primary"
              size="sm"
              @click="showBillModal = true"
            >
              + 记账
            </BaseButton>

            <!-- 用户头像和菜单 -->
            <div class="relative">
              <button
                class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100"
                @click="showUserMenu = !showUserMenu"
              >
                <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span class="text-white text-sm font-medium">
                    {{ userInitial }}
                  </span>
                </div>
                <span class="text-sm text-gray-700">{{ authStore.user?.username }}</span>
              </button>

              <!-- 用户菜单下拉 -->
              <div
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10"
                @click.stop
              >
                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  个人设置
                </a>
                <button
                  class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  @click="handleLogout"
                >
                  退出登录
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <div class="flex">
      <!-- 侧边栏 (桌面端) -->
      <aside class="hidden md:flex md:w-64 md:flex-col">
        <nav class="flex-1 bg-white shadow-sm">
          <div class="px-4 py-6">
            <ul class="space-y-2">
              <li v-for="item in navigation" :key="item.name">
                <router-link
                  :to="item.href"
                  :class="[
                    'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                    $route.path === item.href
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  ]"
                >
                  <component
                    :is="item.icon"
                    :class="[
                      'mr-3 h-5 w-5',
                      $route.path === item.href
                        ? 'text-blue-500'
                        : 'text-gray-400 group-hover:text-gray-500'
                    ]"
                  />
                  {{ item.name }}
                </router-link>
              </li>
            </ul>
          </div>
        </nav>
      </aside>

      <!-- 主内容区 -->
      <main class="flex-1 md:ml-0">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <router-view />
        </div>
      </main>
    </div>

    <!-- 底部导航栏 (移动端) -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
      <div class="flex">
        <router-link
          v-for="item in navigation"
          :key="item.name"
          :to="item.href"
          :class="[
            'flex-1 flex flex-col items-center py-2 px-1',
            $route.path === item.href
              ? 'text-blue-600'
              : 'text-gray-500'
          ]"
        >
          <component
            :is="item.icon"
            class="h-5 w-5 mb-1"
          />
          <span class="text-xs">{{ item.name }}</span>
        </router-link>
      </div>
    </nav>

    <!-- 添加账单模态框 -->
    <BaseModal
      v-model="showBillModal"
      title="添加账单"
      size="lg"
    >
      <BillForm
        :loading="billLoading"
        @submit="handleCreateBill"
        @cancel="showBillModal = false"
      />
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useBillStore } from '@/stores/bill'
import { useAccountStore } from '@/stores/account'
import { useCategoryStore } from '@/stores/category'
import type { BillFormType } from '@/types'
import BaseButton from '@/components/BaseButton.vue'
import BaseModal from '@/components/BaseModal.vue'
import BillForm from '@/components/BillForm.vue'

const router = useRouter()
const authStore = useAuthStore()
const billStore = useBillStore()
const accountStore = useAccountStore()
const categoryStore = useCategoryStore()

const showUserMenu = ref(false)
const showBillModal = ref(false)
const billLoading = ref(false)

// 导航菜单
const navigation = [
  { name: '首页', href: '/', icon: 'svg' },
  { name: '统计', href: '/statistics', icon: 'svg' },
  { name: '资产', href: '/assets', icon: 'svg' },
  { name: '我的', href: '/profile', icon: 'svg' }
]

// 用户名首字母
const userInitial = computed(() => {
  return authStore.user?.username?.charAt(0).toUpperCase() || 'U'
})

// 处理登出
async function handleLogout() {
  try {
    await authStore.logout()
    router.push('/login')
  } catch (error) {
    console.error('登出失败:', error)
  }
}

// 创建账单
async function handleCreateBill(form: BillForm) {
  billLoading.value = true
  try {
    await billStore.createBill(form)
    showBillModal.value = false
    // 刷新相关数据
    billStore.fetchRecentBills()
    accountStore.fetchTotalAssets()
  } catch (error) {
    console.error('创建账单失败:', error)
  } finally {
    billLoading.value = false
  }
}

// 点击外部关闭用户菜单
function handleClickOutside(event: MouseEvent) {
  const target = event.target as Element
  if (!target.closest('.relative')) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  
  // 初始化数据
  accountStore.fetchAccounts()
  categoryStore.fetchCategories()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
