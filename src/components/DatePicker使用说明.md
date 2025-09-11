# DatePicker 组件使用示例

## 基础用法

```vue
<template>
  <div>
    <!-- 基础日期选择 -->
    <DatePicker 
      v-model="date1"
      label="选择日期"
      placeholder="请选择日期"
    />

    <!-- 带时间的日期选择 -->
    <DatePicker 
      v-model="date2"
      label="选择日期和时间"
      :enable-time="true"
      format="YYYY-MM-DD HH:mm"
      placeholder="请选择日期和时间"
    />

    <!-- 带日期范围限制 -->
    <DatePicker 
      v-model="date3"
      label="选择日期（限制范围）"
      :min-date="minDate"
      :max-date="maxDate"
      placeholder="请选择日期"
    />

    <!-- 不可清除的日期选择 -->
    <DatePicker 
      v-model="date4"
      label="必选日期"
      :clearable="false"
      required
      placeholder="请选择日期"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DatePicker from '@/components/DatePicker.vue'

const date1 = ref('')
const date2 = ref('')
const date3 = ref('')
const date4 = ref('')

// 日期范围限制示例
const minDate = ref('2024-01-01')
const maxDate = ref('2024-12-31')
</script>
```

## 在表单中使用

```vue
<template>
  <form @submit.prevent="handleSubmit">
    <DatePicker 
      v-model="form.birthDate"
      label="出生日期"
      required
      :error="errors.birthDate"
      :max-date="new Date().toISOString().split('T')[0]"
    />

    <DatePicker 
      v-model="form.appointmentTime"
      label="预约时间"
      :enable-time="true"
      format="YYYY-MM-DD HH:mm"
      required
      :error="errors.appointmentTime"
      :min-date="new Date().toISOString().split('T')[0]"
    />
  </form>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import DatePicker from '@/components/DatePicker.vue'

const form = reactive({
  birthDate: '',
  appointmentTime: ''
})

const errors = reactive({
  birthDate: '',
  appointmentTime: ''
})

function handleSubmit() {
  // 表单提交逻辑
  console.log('表单数据:', form)
}
</script>
```

## 替换现有组件示例

在你的 BillForm 组件中，可以这样替换原生日期输入：

```vue
<!-- 原来的代码 -->
<BaseInput 
  v-model="form.date" 
  type="date" 
  label="时间" 
  required 
  :error="errors.date" 
/>

<!-- 替换为 -->
<DatePicker 
  v-model="form.date"
  label="时间"
  required
  :error="errors.date"
  placeholder="请选择日期"
/>
```

## 特性说明

1. **响应式设计** - 自适应不同屏幕尺寸
2. **无障碍支持** - 支持键盘导航和屏幕阅读器
3. **高度可定制** - 支持多种尺寸、格式和样式配置
4. **事件支持** - 提供 change、focus、blur 等事件
5. **类型安全** - 完整的 TypeScript 类型定义
6. **主题一致** - 与项目中其他组件保持一致的设计风格