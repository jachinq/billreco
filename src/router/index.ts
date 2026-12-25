import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// 路由组件懒加载
const LoginView = () => import('@/views/LoginView.vue')
const RegisterView = () => import('@/views/RegisterView.vue')
const AppLayout = () => import('@/components/Layout/AppLayout.vue')
const HomeView = () => import('@/views/HomeView.vue')
const BillListView = () => import('@/views/BillListView.vue')
const BillCreateView = () => import('@/views/BillCreateView.vue')
const BillEditView = () => import('@/views/BillEditView.vue')
const StatisticsView = () => import('@/views/StatisticsView.vue')
const AssetsView = () => import('@/views/AssetsView.vue')
const ProfileView = () => import('@/views/ProfileView.vue')
const CategoryManageView = () => import('@/views/CategoryManageView.vue')
const AccountManageView = () => import('@/views/AccountManageView.vue')
const AccountFlowView = () => import('@/views/AccountFlowView.vue')
const TemplateManageView = () => import('@/views/TemplateManageView.vue')
const ServerView = () => import('@/views/ServerView.vue')
const CategoryStatView = () => import('@/views/CategoryStatView.vue')

const routes = [
  {
    path: '/server',
    name: 'Server',
    component: ServerView,
    meta: {
      requiresAuth: false,
      title: '服务器设置'
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: {
      requiresAuth: false,
      title: '登录'
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
    meta: {
      requiresAuth: false,
      title: '注册'
    }
  },
  {
    path: '/',
    component: AppLayout,
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: '',
        name: 'Home',
        component: HomeView,
        meta: {
          title: '首页'
        }
      },
      {
        path: '/statistics',
        name: 'Statistics',
        component: StatisticsView,
        meta: {
          title: '统计分析'
        }
      },
      {
        path: '/assets',
        name: 'Assets',
        component: AssetsView,
        meta: {
          title: '资产管理'
        }
      },
      {
        path: '/profile',
        name: 'Profile',
        component: ProfileView,
        meta: {
          title: '个人设置'
        }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  },

  {
    path: '/bills/create',
    name: 'BillCreate',
    component: BillCreateView,
    meta: {
      title: '新增账单'
    }
  },
  {
    path: '/bills/edit/:id',
    name: 'BillEdit',
    component: BillEditView,
    meta: {
      title: '编辑账单'
    }
  },
  {
    path: '/bills',
    name: 'BillList',
    component: BillListView,
    meta: {
      title: '账单查询'
    }
  },
  {
    path: '/category-manage',
    name: 'CategoryManage',
    component: CategoryManageView,
    meta: {
      title: '分类管理'
    }
  },
  {
    path: '/account-manage',
    name: 'AccountManage',
    component: AccountManageView,
    meta: {
      title: '账户管理'
    }
  },
  {
    path: '/flows',
    name: 'AccountFlows',
    component: AccountFlowView,
    meta: {
      title: '账户流水'
    }
  },
  {
    path: '/template-manage',
    name: 'TemplateManage',
    component: TemplateManageView,
    meta: {
      title: '模板管理'
    }
  },
  {
    path: '/category-stats',
    name: 'CategoryStat',
    component: CategoryStatView,
    meta: {
      title: '分类统计'
    }
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to: any, _from: any, savedPosition: any) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫
router.beforeEach(async (to: any, _from: any, next: any) => {
  const authStore = useAuthStore()

  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 记账助手`
  } else {
    document.title = '记账助手'
  }

  // 检查是否需要认证
  const requiresAuth = to.matched.some((record: any) => record.meta.requiresAuth !== false)
  if (requiresAuth) {
    // 需要认证的路由
    if (!authStore.isAuthenticated) {
      // 未登录，重定向到登录页
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
      return
    }

    // 已登录但用户信息为空，尝试获取用户信息
    if (!authStore.user && authStore.token) {
      try {
        await authStore.getCurrentUser()
      } catch (error) {
        // 获取用户信息失败，重定向到登录页
        authStore.logout()
        next({
          path: '/login',
          query: { redirect: to.fullPath }
        })
        return
      }
    }
  } else {
    // 不需要认证的路由
    if (authStore.isAuthenticated && (to.path === '/login' || to.path === '/register')) {
      // 已登录用户访问登录/注册页，重定向到首页
      next('/')
      return
    }
  }

  next()
})

// 路由错误处理
router.onError((error: any) => {
  console.error('路由错误:', error)
})

export default router
