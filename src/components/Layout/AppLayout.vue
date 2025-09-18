<template>
  <div class="min-h-screen bg-background">

    <!-- 顶部导航栏 -->
    <header class="bg-primary shadow-sm border-b border-secondary">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-0">
        <div class="flex justify-between items-center h-16">
          <!-- Logo 和标题 -->
          <RouterLink to="/" class="flex items-center space-x-3">
            <div class="w-8 h-8 bg-blue-400 rounded-lg flex items-center justify-center">
              <span class="text-text-primary font-bold text-lg">B</span>
            </div>
            <h1 class="text-xl font-semibold text-text-primary">记账助手</h1>
          </RouterLink>

          <!-- 顶部导航(桌面端) -->
          <nav class="hidden md:block border-b border-secondary">
            <div class="flex gap-2">
              <template v-for="item in navigation" :key="item.name" :to="item.href" :class="[
                'flex-1 flex flex-col items-center py-2 px-1 transition-colors duration-200',
                $route.path === item.href
                  ? 'text-info-text'
                  : 'text-text-secondary hover:bg-secondery hover:text-text-primary'
              ]">
                <router-link :to="item.href" :class="[
                  'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 hover:bg-info-hover/25',
                  $route.path === item.href
                    ? 'text-info-text'
                    : 'text-text-secondary hover:text-text-primary'
                ]">
                  <component :is="iconMap[item.icon]" :class="['mr-3 h-5 w-5 transition-colors duration-200',
                    $route.path === item.href ? 'fill-info-text' : 'fill-text-secondary'
                  ]" />
                  {{ item.name }}
                </router-link>
              </template>
            </div>
          </nav>

          <!-- 右侧用户信息 -->
          <div class="flex items-center space-x-4">
            <!-- 添加账单按钮 -->
            <div class="hidden md:block">
              <BaseButton type="primary" size="sm" @click="router.push('/bills/create')">
                + 记账
              </BaseButton>
            </div>

            <!-- 用户头像和菜单 -->
            <div class="relative">
              <button
                class="flex items-center space-x-2 p-2 rounded-lg bg-primary hover:bg-card-secondary transition-colors duration-200"
                @click="showUserMenu = !showUserMenu">
                <div class="w-8 h-8 bg-info-bg rounded-full flex items-center justify-center">
                  <component :is="iconMap.user" class="fill-text-secondary w-4 h-4" />
                </div>
                <span class="text-sm text-text-primary">{{ authStore.user?.username }}</span>
              </button>

              <!-- 用户菜单下拉 -->
              <div v-if="showUserMenu"
                class="absolute right-0 mt-3 w-48 bg-card-primary rounded-md shadow-lg py-1 z-10 border border-secondary "
                @click.stop>
                <button
                  class="block w-full text-left px-4 py-2 text-sm text-text-secondary hover:bg-card-secondary transition-colors duration-200"
                  @click="showUserMenu = false;router.push('/profile')">
                  个人设置
                </button>
                <ThemeToggle @close="showUserMenu = false" />
                <button
                  class="block w-full text-left px-4 py-2 text-sm text-text-secondary hover:bg-card-secondary transition-colors duration-200"
                  @click="handleLogout">
                  退出登录
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- 主要内容区域-->
    <main class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-18 md:pb-6 scroll-smooth">
      <router-view />
    </main>

    <!-- 底部导航栏 (移动端) -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 bg-primary border-t border-secondary shadow-sm pb-2">
      <div class="flex items-center">
        <router-link v-for="item in navigationPhone" :key="item.name" :to="item.href" :class="[
          'flex-1 flex flex-col items-center py-2 px-1 transition-colors duration-200',
          $route.path === item.href
            ? 'text-info-text'
            : 'text-text-secondary hover:bg-secondery hover:text-text-primary'
        ]">
          <template v-if="item.icon === 'plus'">
            <div class="fill-text-secondary bg-info-bg px-4 py-2 rounded-full">
              <component :is="iconMap[item.icon]" class="h-6 w-6" />
            </div>
          </template>
          <template v-else>
            <component :is="iconMap[item.icon]" :class="['h-5 w-5 mb-1',
              $route.path === item.href ? 'fill-info-text' : 'fill-text-secondary'
            ]" />
            <span class="text-xs">{{ item.name }}</span>
          </template>
        </router-link>
      </div>
    </nav>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAccountStore } from '@/stores/account'
import { useCategoryStore } from '@/stores/category'
import { useThemeStore } from '@/stores/theme'
import BaseButton from '@/components/BaseButton.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { iconMap, type IconType } from '@/components/icon'

const router = useRouter()
const authStore = useAuthStore()
const accountStore = useAccountStore()
const categoryStore = useCategoryStore()
const themeStore = useThemeStore()

const showUserMenu = ref(false)

// 导航菜单
const navigation: Array<{ name: string; href: string; icon: IconType }> = [
  { name: '首页', href: '/', icon: 'home' },
  { name: '统计', href: '/statistics', icon: 'statistics' },
  { name: '资产', href: '/assets', icon: 'assets' },
  { name: '我的', href: '/profile', icon: 'profile' }
]
const navigationPhone: Array<{ name: string; href: string; icon: IconType}> = [
  { name: '首页', href: '/', icon: 'home' },
  { name: '统计', href: '/statistics', icon: 'statistics' },
  { name: '', href: '/bills/create', icon: 'plus' },
  { name: '资产', href: '/assets', icon: 'assets' },
  { name: '我的', href: '/profile', icon: 'profile' }
]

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
// async function handleCreateBill(form: BillFormType) {
//   billLoading.value = true
//   try {
//     await billStore.createBill(form)
//     showBillModal.value = false
//     // 刷新相关数据
//     billStore.fetchRecentBills()
//     accountStore.fetchTotalAssets()
//   } catch (error) {
//     console.error('创建账单失败:', error)
//   } finally {
//     billLoading.value = false
//   }
// }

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

  // 初始化主题
  themeStore.initialize()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
