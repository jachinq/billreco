<template>

  <template v-if="showType === ShowType.None">
    <BillCard v-for="bill in bills" :key="bill.id" :bill="bill" @edit="handleEditBill" @delete="handleDeleteBill" />
  </template>
  <template v-else-if="showType === ShowType.Day">
    <div v-for="item in groupItems">
      <div class="text-center flex justify-between p-4 font-bold select-none">
        <span class="text-text-secondary text-sm sm:text-lg">{{ item.date }}</span>
        <div class="flex items-center text-xs sm:text-base gap-2">
          <span v-if="item.expense > 0">支出{{ formatAmount(item.expense) }}</span>
          <span v-if="item.income > 0">收入{{ formatAmount(item.income) }}</span>
          <span v-if="item.transfer > 0">转账{{ formatAmount(item.transfer) }}</span>
        </div>
      </div>
      <BillCard v-for="bill in item.bills" :key="bill.id" :bill="bill" :show-date="false" @edit="handleEditBill"
        @delete="handleDeleteBill" />

      </div>
      <BackToTop />
  </template>

</template>

<script setup lang="ts">
import { Bill } from '@/types';
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import BillCard from './BillCard.vue';
import { formatAmount, formatDate } from '@/utils';
import BackToTop from './BackToTop.vue';

enum ShowType {
  None, // 不分块
  Day, // 按天分块
  Month // 按月分块
}

interface ShowItem {
  date: string,
  bills: Bill[],
  expense: number,
  income: number,
  transfer: number
}

interface Props {
  bills: Bill[],
  showType?: ShowType
}

const props = withDefaults(defineProps<Props>(), {
  showType: ShowType.Day
})

const emit = defineEmits<{
  refresh: []
}>()

const router = useRouter()

// 计算属性
const groupItems = computed(() => {
  const days = new Set<string>()
  props.bills.forEach(bill => {
    days.add(formatDate(bill.date))
  })
  const result: ShowItem[] = []
  days.forEach(date => {
    const bills = props.bills.filter(bill => formatDate(bill.date) === date)
    const expense = bills.filter(bill => bill.bill_type === 'expense').reduce((acc, cur) => acc + cur.amount, 0)
    const income = bills.filter(bill => bill.bill_type === 'income').reduce((acc, cur) => acc + cur.amount, 0)
    const transfer = bills.filter(bill => bill.bill_type === 'transfer').reduce((acc, cur) => acc + cur.amount, 0)
    result.push({ date, bills, expense, income, transfer })
  })
  return result
})

// 编辑账单
function handleEditBill(bill: Bill) {
  router.push(`/bills/edit/${bill.id}`)
}

// 删除账单
function handleDeleteBill() {
  emit('refresh')
}
</script>