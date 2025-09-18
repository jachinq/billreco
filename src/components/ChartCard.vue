<template>
  <div class="card p-6">
    <!-- 图表标题 -->
    <div class="flex items-center justify-between mb-4">
      <h3 v-if="title" class="text-lg font-semibold text-text-primary">{{ title }}</h3>
      <div v-if="$slots.actions" class="flex items-center space-x-2">
        <slot name="actions"></slot>
      </div>
    </div>

    <!-- 图表内容 -->
    <div class="relative" :style="{ height: height + 'px' }">
      <canvas ref="chartRef"></canvas>
    </div>

    <!-- 图表说明 -->
    <div v-if="$slots.legend" class="mt-4 pt-4 border-t border-border-secondary">
      <slot name="legend"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import {
  Chart,
  CategoryScale,
  BarElement,
  LinearScale,
  LineElement,
  LineController,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartConfiguration,
  DoughnutController,
  BarController,
  PolarAreaController,
  RadialLinearScale
} from 'chart.js'

// 注册 Chart.js 组件
Chart.register(
  CategoryScale,
  LinearScale,
  LineElement,
  LineController,
  BarElement,
  PointElement,
  ArcElement,
  DoughnutController,
  PolarAreaController,
  RadialLinearScale,
  BarController,
  Title,
  Tooltip,
  Legend,
  Filler
)

interface Props {
  title: string
  type: 'bar' | 'line' | 'pie' | 'doughnut' | 'polarArea'
  data: any
  options?: any
  height?: number
}

const props = withDefaults(defineProps<Props>(), {
  height: 300
})

const chartRef = ref<HTMLCanvasElement>()
let chartInstance: Chart | null = null

// 默认配置
const defaultOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
    },
    tooltip: {
      mode: 'index' as const,
      intersect: false,
    },
  },
  scales: {
    x: {
      display: true,
      grid: {
        display: false,
      },
    },
    y: {
      display: true,
      grid: {
        color: 'rgba(0, 0, 0, 0.1)',
      },
      ticks: {
        callback: function(value: any) {
          // 格式化Y轴数值，添加千分位分隔符
          return new Intl.NumberFormat('zh-CN').format(value)
        }
      }
    },
  },
}

// 创建图表
function createChart() {
  if (!chartRef.value) return

  const config: ChartConfiguration = {
    type: props.type,
    data: props.data,
    options: {
      ...defaultOptions,
      ...props.options,
    },
  }

  chartInstance = new Chart(chartRef.value, config)
}

// 更新图表数据
function updateChart() {
  if (chartInstance) {
    if (!props.data) {
      return
    }
    chartInstance.data = props.data
    chartInstance.update()
  }
}

// 销毁图表
function destroyChart() {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
}

// 监听数据变化
watch(() => props.data, updateChart, { deep: true })

onMounted(() => {
  createChart()
})

onUnmounted(() => {
  destroyChart()
})
</script>
