<template>
  <div class="min-h-screen bg-background">

    <!-- 顶部导航栏 -->
    <header class="bg-primary shadow-sm border-b border-secondary">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-0">
        <div class="flex justify-between items-center h-16">
          <!-- Logo 和标题 -->
          <div class="flex items-center gap-3 cursor-default select-none">
            <div class="w-8 h-8 bg-blue-400 rounded-lg flex items-center justify-center">
              <span class="text-text-primary font-bold text-lg">B</span>
            </div>
            <h1 class="text-xl font-semibold text-text-primary"> {{ title }}</h1>
          </div>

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

          <!-- 右侧操作栏 -->
          <div class="flex items-center gap-2">
            <div v-if="title == '首页'">
              <router-link to="/bills"
                class="text-sm text-info-text hover:text-info-hover transition-colors duration-200">
                搜索账单
              </router-link>
            </div>
            <div v-else-if="title == '资产管理'" class="flex items-center gap-3">
              <router-link to="/flows"
                class="text-sm text-info-text hover:text-info-hover transition-colors duration-200">
                账户流水
              </router-link>
              <router-link to="/account-manage"
                class="text-sm text-info-text hover:text-info-hover transition-colors duration-200">
                账户管理
              </router-link>
            </div>

            <!-- 添加账单按钮 -->
            <div class="hidden md:block">
              <BaseButton type="primary" size="sm" @click="router.push('/bills/create')">
                + 记账
              </BaseButton>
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
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BaseButton from '@/components/BaseButton.vue'
import { iconMap, type IconType } from '@/components/icon'

const router = useRouter()

const showUserMenu = ref(false)

// 导航菜单
const navigation: Array<{ name: string; href: string; icon: IconType }> = [
  { name: '首页', href: '/', icon: 'home' },
  { name: '统计', href: '/statistics', icon: 'statistics' },
  { name: '资产', href: '/assets', icon: 'assets' },
  { name: '我的', href: '/profile', icon: 'profile' }
]
const navigationPhone: Array<{ name: string; href: string; icon: IconType }> = [
  { name: '首页', href: '/', icon: 'home' },
  { name: '统计', href: '/statistics', icon: 'statistics' },
  { name: '', href: '/bills/create', icon: 'plus' },
  { name: '资产', href: '/assets', icon: 'assets' },
  { name: '我的', href: '/profile', icon: 'profile' }
]

const title = computed(() => {
  const route = router.currentRoute.value
  return route.meta?.title || '记账助手'
})

// 点击外部关闭用户菜单
function handleClickOutside(event: MouseEvent) {
  const target = event.target as Element
  if (!target.closest('.relative')) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
