<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航栏 -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo 和标题 -->
          <RouterLink to="/" class="flex items-center space-x-3">
            <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-lg">B</span>
            </div>
            <h1 class="text-xl font-semibold text-gray-900">记账助手</h1>
          </RouterLink>

          <!-- 右侧用户信息 -->
          <div class="flex items-center space-x-4">
            <!-- 添加账单按钮 -->
            <BaseButton type="primary" size="sm" @click="router.push('/bills/create')">
              + 记账
            </BaseButton>

            <!-- 用户头像和菜单 -->
            <div class="relative">
              <button class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100"
                @click="showUserMenu = !showUserMenu">
                <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span class="text-white text-sm font-medium">
                    {{ userInitial }}
                  </span>
                </div>
                <span class="text-sm text-gray-700">{{ authStore.user?.username }}</span>
              </button>

              <!-- 用户菜单下拉 -->
              <div v-if="showUserMenu" class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10"
                @click.stop>
                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  @click="router.push('/profile')">
                  个人设置
                </a>
                <button class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  @click="handleLogout">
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
                <router-link :to="item.href" :class="[
                  'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                  $route.path === item.href
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                ]">
                  <component :is="item.icon" :class="[
                    'mr-3 h-5 w-5',
                    $route.path === item.href
                      ? 'text-blue-500'
                      : 'text-gray-400 group-hover:text-gray-500'
                  ]" />
                  {{ item.name }}
                </router-link>
              </li>
            </ul>
          </div>
        </nav>
      </aside>

      <!-- 主内容区 -->
      <main class="flex-1 md:ml-0">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
          <router-view />
        </div>
      </main>
    </div>

    <!-- 底部导航栏 (移动端) -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 bg-gray-300 border-t border-gray-200 shadow-sm">
      <div class="flex">
        <router-link v-for="item in navigation" :key="item.name" :to="item.href" :class="[
          'flex-1 flex flex-col items-center py-2 px-1',
          $route.path === item.href
            ? 'text-blue-600'
            : 'text-gray-500'
        ]">
          <!-- <component :is="item.icon" class="h-5 w-5 mb-1" /> -->
          <div>
            <svg v-if="item.href=='/'" t="1757604747248" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="971" width="20" height="20"><path d="M780.0832 72.448H250.1632a132.8128 132.8128 0 0 0-132.7104 132.6592v686.8992a30.72 30.72 0 0 0 52.4288 21.76l74.0864-73.6768 110.8992 103.2192a30.72 30.72 0 0 0 40.96 0.768l121.4976-105.3184L629.76 943.3088a30.72 30.72 0 0 0 40.96 0.768l119.9616-104.0384 68.8128 73.472a30.72 30.72 0 0 0 53.1456-20.992V205.1072a132.8128 132.8128 0 0 0-132.5568-132.6592z m71.2192 742.4l-35.84-38.2976a30.72 30.72 0 0 0-42.5472-2.2016l-121.4976 105.3184-112.3328-104.6016a30.72 30.72 0 0 0-40.96-0.7168l-121.6 105.216-112.3328-104.6016a30.72 30.72 0 0 0-42.5984 0.7168l-42.7008 42.4448V205.1072a71.3216 71.3216 0 0 1 71.2704-71.2192h529.92a71.3216 71.3216 0 0 1 71.2192 71.2192z" fill="#515151" p-id="972"></path><path d="M640 664.32H390.0928a30.72 30.72 0 0 0 0 61.44H640a30.72 30.72 0 1 0 0-61.44zM390.8096 462.1824a30.72 30.72 0 0 0 0 61.44h93.5936v60.8768a30.72 30.72 0 0 0 61.44 0v-60.8768h93.5424a30.72 30.72 0 0 0 0-61.44h-93.5424v-60.928h93.5424a30.72 30.72 0 0 0 0-61.44h-69.4784L658.176 271.36a30.72 30.72 0 1 0-37.5808-48.5888l-105.472 81.6128L409.6 222.9248A30.72 30.72 0 0 0 372.0192 271.36L460.288 339.8144H390.8096a30.72 30.72 0 1 0 0 61.44h93.5936v60.928z" fill="#515151" p-id="973"></path></svg>

            <svg v-if="item.href=='/statistics'" t="1757605084398" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1517" width="20" height="20"><path d="M642.6112 431.0016h-261.12a30.72 30.72 0 0 0 0 61.44h261.12a30.72 30.72 0 0 0 0-61.44zM562.0736 635.7504H381.3888a30.72 30.72 0 0 0 0 61.44h180.6848a30.72 30.72 0 1 0 0-61.44z" fill="#555555" p-id="1518"></path><path d="M728.9344 149.3504a115.8144 115.8144 0 0 0-111.1552-83.8656H406.2208a115.8144 115.8144 0 0 0-111.1552 83.8656 184.32 184.32 0 0 0-174.08 183.808v435.968a184.32 184.32 0 0 0 184.32 184.064h414.1056a184.32 184.32 0 0 0 184.064-184.064V333.1584a184.32 184.32 0 0 0-174.5408-183.808z m-322.56-22.4256h211.5584a54.1696 54.1696 0 0 1 54.1184 53.0432v6.8608c0 0.8704-0.256 1.8432-0.4096 2.7136s0 1.7408-0.4608 2.6112a25.2928 25.2928 0 0 1-0.6656 2.6624c0 0.8192-0.4096 1.6896-0.6656 2.5088s-0.6144 1.6896-0.9216 2.5088-0.5632 1.6384-0.9216 2.4064-0.768 1.6384-1.1776 2.4576-0.7168 1.536-1.1264 2.2528-0.9216 1.536-1.3824 2.304l-1.3312 2.1504-1.6384 2.2016-1.4848 1.8944c-0.6144 0.768-1.28 1.4336-1.8944 2.1504l-1.5872 1.6896c-0.7168 0.7168-1.4336 1.3312-2.2016 1.9968l-1.6384 1.4848-2.4576 1.8432-1.6896 1.2288c-0.9216 0.6144-1.8432 1.1264-2.7648 1.6896l-1.6896 1.024c-1.024 0.5632-2.0992 1.024-3.1744 1.536l-1.536 0.7168c-1.1776 0.512-2.3552 0.9216-3.584 1.3312l-1.3824 0.512c-1.3824 0.4096-2.7648 0.768-4.1984 1.0752l-0.9728 0.256a54.7328 54.7328 0 0 1-10.9056 1.0752h-211.968a54.7328 54.7328 0 0 1-10.9056-1.0752h-0.8192l-4.352-1.1264-1.024-0.512c-1.2288-0.4608-2.4576-0.8704-3.6864-1.3824L384 230.4l-3.2768-1.5872-1.8432-1.024c-0.9728-0.5632-1.9456-1.1264-2.8672-1.7408a18.176 18.176 0 0 1-1.5872-1.1776c-0.8704-0.6144-1.7408-1.2288-2.56-1.8944l-1.536-1.3824c-0.768-0.7168-1.5872-1.3824-2.304-2.0992s-0.9728-1.0752-1.4848-1.6384-1.3824-1.4336-1.9968-2.2016-0.9216-1.1776-1.3824-1.792a25.6 25.6 0 0 1-1.7408-2.3552c-0.4608-0.6144-0.8192-1.3312-1.2288-1.9968s-1.024-1.5872-1.4848-2.4064-0.7168-1.4336-1.0752-2.1504-0.8704-1.6896-1.2288-2.56l-0.8704-2.304-0.9728-2.6112c0-0.8192-0.4608-1.6384-0.6656-2.4576a26.1632 26.1632 0 0 1-0.6656-2.7136c0-0.8192-0.3072-1.6896-0.4608-2.56s-0.3072-1.8432-0.4096-2.7648 0-1.792 0-2.6624v-2.8672-1.3312a54.1696 54.1696 0 0 1 53.8624-53.1968z m435.2 642.2016a122.88 122.88 0 0 1-122.624 122.624H304.9472a122.88 122.88 0 0 1-122.88-122.624V333.1584A122.88 122.88 0 0 1 294.5024 210.944a4.5056 4.5056 0 0 0 0 0.768c0.6656 2.6112 1.4848 5.12 2.3552 7.6288a5.4784 5.4784 0 0 0 0.3584 0.9728q1.3824 3.9424 3.072 7.68l0.7168 1.536c1.1264 2.4576 2.3552 5.12 3.6864 7.2704l0.6144 1.1264c1.3312 2.2528 2.6624 4.5056 4.096 6.656l0.512 0.768c1.4848 2.2528 3.1232 4.4544 4.7616 6.6048l1.0752 1.3312c1.6896 2.0992 3.4304 4.1472 5.12 6.0928l0.9728 1.024c1.792 1.8944 3.6352 3.7376 5.5296 5.4784a5.8368 5.8368 0 0 0 0.5632 0.5632c1.9968 1.8432 4.096 3.584 6.2464 5.12l1.3312 1.0752c2.0992 1.5872 4.3008 3.1744 6.5024 4.6592l1.28 0.8192c2.2016 1.4336 4.4544 2.7648 6.7584 4.0448l0.5632 0.3584c2.4064 1.28 5.12 2.5088 7.424 3.6352l1.536 0.7168c2.5088 1.0752 5.12 2.0992 7.5776 3.0208l1.4848 0.512c2.6112 0.8704 5.12 1.6896 7.8336 2.3552h0.4608c2.7136 0.6656 5.4784 1.28 8.2944 1.792l1.7408 0.3072c2.7136 0.4096 5.4784 0.768 8.2944 1.024h1.6896c2.9184 0 5.7856 0.3584 8.7552 0.3584h211.8656c2.9696 0 5.8368 0 8.7552-0.3584h1.6896c2.816-0.256 5.5808-0.6144 8.2944-1.024l1.7408-0.3072c2.816-0.512 5.5808-1.1264 8.2944-1.792h0.4608c2.6624-0.6656 5.12-1.4848 7.8336-2.3552l1.4848-0.512c2.56-0.9216 5.12-1.9456 7.5776-3.0208l1.536-0.7168c2.5088-1.1264 5.12-2.3552 7.424-3.6352l0.5632-0.3584c2.304-1.28 4.5568-2.6112 6.7584-4.0448l1.28-0.8192c2.2016-1.4848 4.4032-3.072 6.5024-4.6592l1.3312-1.0752c2.1504-1.6896 4.2496-3.4304 6.2464-5.12l0.5632-0.5632c1.8944-1.7408 3.7376-3.584 5.5296-5.4784l0.9728-1.024c1.792-1.9456 3.5328-3.9936 5.12-6.0928l1.0752-1.3312c1.6384-2.1504 3.2768-4.352 4.7616-6.6048a6.656 6.656 0 0 0 0.512-0.768c1.4336-2.1504 2.816-4.4032 4.096-6.656l0.6144-1.1264c1.3312-2.3552 2.56-4.8128 3.6864-7.2704l0.7168-1.536c1.1264-2.5088 2.1504-5.12 3.1232-7.68l0.3072-0.9728c0.8704-2.5088 1.6896-5.12 2.3552-7.6288a4.5056 4.5056 0 0 0 0-0.768 122.88 122.88 0 0 1 112.1792 122.2144z" fill="#555555" p-id="1519"></path></svg>

            <svg v-if="item.href=='/assets'" t="1757605026889" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1294" width="20" height="20"><path d="M874.752 398.6432h-36.4032a146.6368 146.6368 0 0 0-132.4544-140.9024L650.24 152.3712a116.0192 116.0192 0 0 0-156.9792-48.4352L197.2736 260.608l-1.7408 1.0752a146.7392 146.7392 0 0 0-109.8752 141.824v382.0544A146.5856 146.5856 0 0 0 232.0896 931.84h459.9296a146.5856 146.5856 0 0 0 146.432-146.432v-17.152h36.3008a73.8816 73.8816 0 0 0 73.8304-73.7792V472.4224a73.8816 73.8816 0 0 0-73.8304-73.7792zM522.24 158.2592a54.6304 54.6304 0 0 1 73.9328 22.784l40.1408 76.032H335.36z m255.0272 627.3024a85.0432 85.0432 0 0 1-84.992 84.992H232.0896a85.0944 85.0944 0 0 1-84.992-84.992V403.5072a85.0944 85.0944 0 0 1 84.992-84.992h459.9296a85.0944 85.0944 0 0 1 84.8896 80.128h-163.3792a184.8832 184.8832 0 0 0 0 369.7664h163.4816z m110.1312-90.9312a12.3904 12.3904 0 0 1-12.3904 12.3392h-267.4688a111.3088 111.3088 0 0 1-12.4416-1.28 122.3168 122.3168 0 0 1-17.8688-4.096 123.4432 123.4432 0 0 1 36.6592-241.3568h261.12a12.3904 12.3904 0 0 1 12.3904 12.3392z" fill="#555555" p-id="1295"></path><path d="M606.72 583.5264m-39.168 0a39.168 39.168 0 1 0 78.336 0 39.168 39.168 0 1 0-78.336 0Z" fill="#555555" p-id="1296"></path></svg>

            <svg v-if="item.href=='/profile'" t="1757605124601" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1740" width="20" height="20"><path d="M727.9104 346.368A268.3392 268.3392 0 1 0 325.2736 578.56a371.7632 371.7632 0 0 0-237.0048 346.0096 30.72 30.72 0 0 0 61.44 0 310.2208 310.2208 0 0 1 309.8624-309.8624 268.5952 268.5952 0 0 0 268.3392-268.3392z m-268.3392 206.848a206.848 206.848 0 1 1 206.8992-206.848 207.0528 207.0528 0 0 1-206.8992 206.848zM905.0112 892.0576h-284.6208a30.72 30.72 0 1 0 0 61.44h284.6208a30.72 30.72 0 0 0 0-61.44zM905.0112 740.5056h-220.16a30.72 30.72 0 1 0 0 61.44h220.16a30.72 30.72 0 0 0 0-61.44zM713.4208 632.7808a30.72 30.72 0 0 0 30.72 30.72h160.8704a30.72 30.72 0 0 0 0-61.44h-160.8704a30.72 30.72 0 0 0-30.72 30.72z" fill="#555555" p-id="1741"></path></svg>
          </div>
          <span class="text-xs">{{ item.name }}</span>
        </router-link>
      </div>
    </nav>

    <!-- 添加账单模态框 -->
    <!-- <BaseModal v-model="showBillModal" title="添加账单" size="lg">
      <BillForm :loading="billLoading" @submit="handleCreateBill" @cancel="showBillModal = false" />
    </BaseModal> -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAccountStore } from '@/stores/account'
import { useCategoryStore } from '@/stores/category'
import BaseButton from '@/components/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()
const accountStore = useAccountStore()
const categoryStore = useCategoryStore()

const showUserMenu = ref(false)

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
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
