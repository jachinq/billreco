<template>
  <div class="min-h-screen bg-background">

    <!-- 页面头部 -->
    <div class="bg-primary shadow-sm border-b border-secondary pt-8 sm:p-0">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center h-16">
          <button @click="$router.back()" class="p-2 rounded-lg hover:bg-muted transition-colors">
            <component :is="iconMap.arrowLeft" class="w-6 h-6" />
          </button>
          <h1 class="text-md sm:text-xl font-semibold text-text-primary">分类统计</h1>
        </div>
      </div>
    </div>

    <div class="max-w-6xl sm:mx-auto p-2 sm:p-6 bg-background space-y-2 sm:space-y-6">

      <div class="bg-card-primary rounded-lg p-4 grid grid-cols-2 gap-2">
        <div class="flex flex-col text-center">
          <span>总金额</span>
          <span class="text-lg font-bold text-error-text">{{ formatAmount(categoryStat?.amount || 0) }}</span>
        </div>
        <div class="flex flex-col text-center">
          <span>总笔数</span>
          <span class="text-lg font-bold ">{{ categoryStat?.bills.length }}</span>
        </div>
      </div>

      <!-- 二级分类排行 -->
      <div v-if="secondCategoryStatList.length > 0"
        class="bg-card-primary rounded-lg shadow-sm border border-secondary">
        <div class="p-4 sm:p-6 border-b border-muted">
          <div class="flex items-center justify-between">
            <h2 class="font-semibold text-text-secondary">二级分类排行</h2>
          </div>
        </div>

        <div class="p-2 sm:p-6 space-y-4">
          <div v-for="category in secondCategoryStatList" :key="category.category_id" class="relative"
            @click="category.showDetail = !category.showDetail">
            <StatDetailCard :category="category" :enable-detail="false" :type="type" />
          </div>
        </div>
      </div>

      <BillCard v-for="bill in categoryStat?.bills" :key="bill.id" :bill="bill" />
      <div class="w-full flex items-center justify-center py-2 bg-card-primary">
        <component :is="iconMap.arrowUp" @click="backToTop"
          class="w-6 h-6 sm:w-8 sm:h-8 fill-text-secondary cursor-pointer hover:fill-info-text" />
      </div>

    </div>

  </div>
</template>

<script setup lang="ts">




import { iconMap } from '@/components/icon'
import BillCard from '@/components/BillCard.vue'
import { computed } from 'vue'
import { useStatisticsStore } from '@/stores'
import { useRoute } from 'vue-router'
import { formatAmount } from '@/utils'
import StatDetailCard from '@/components/StatDetailCard.vue'


const statisticsStore = useStatisticsStore();
const route = useRoute()

const categoryId = Number(route.query.id)
const type = route.query.type as 'expense' | 'income'

const categoryStat = computed(() => {
  const stat = statisticsStore.categoryStats.first[type].find(item => item.category_id === categoryId)
  console.log('stat', categoryId, stat, statisticsStore.categoryStats.first.expense)
  return stat
})

const secondCategoryStatList = computed(() => {
  const list = statisticsStore.categoryStats.second[type].filter(item => item.parent_category_id === categoryId)
  console.log('secondCategoryStat', categoryId, list)
  return list
})

function backToTop() {
  // 开启丝滑滚动
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

</script>