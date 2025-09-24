# BaseSlider 滑动选择组件使用说明

## 组件概述

`BaseSlider` 是一个功能丰富的滑动选择组件，支持自定义范围、步进、样式主题和交互反馈。

## 基本属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `modelValue` | `number` | `0` | 当前值，支持 v-model |
| `min` | `number` | `0` | 最小值 |
| `max` | `number` | `100` | 最大值 |
| `step` | `number` | `1` | 步进值，0 表示连续滑动 |
| `disabled` | `boolean` | `false` | 是否禁用 |
| `label` | `string` | - | 标签文本 |
| `required` | `boolean` | `false` | 是否必填（显示红色星号）|
| `error` | `string` | - | 错误提示信息 |
| `help` | `string` | - | 帮助文本 |

## 样式属性

| 属性 | 类型 | 默认值 | 可选值 | 说明 |
|------|------|--------|--------|------|
| `size` | `string` | `'md'` | `'sm'`, `'md'`, `'lg'` | 组件尺寸 |
| `color` | `string` | `'primary'` | `'primary'`, `'success'`, `'warning'`, `'danger'` | 主题颜色 |

## 显示属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `showValue` | `boolean` | `false` | 是否显示当前值提示 |
| `showRange` | `boolean` | `false` | 是否显示范围标签 |
| `showSteps` | `boolean` | `false` | 是否显示步进点 |
| `formatter` | `(value: number) => string` | - | 自定义值格式化函数 |

## 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| `update:modelValue` | `value: number` | 值变化时触发，用于 v-model |
| `change` | `value: number` | 值变化时触发 |

## 使用示例

### 基础用法

```vue
<template>
  <BaseSlider 
    v-model="volume" 
    label="音量" 
    :min="0" 
    :max="100" 
    :step="5"
  />
</template>

<script setup>
import { ref } from 'vue'
import BaseSlider from '@/components/BaseSlider.vue'

const volume = ref(50)
</script>
```

### 带值显示和范围标签

```vue
<template>
  <BaseSlider 
    v-model="temperature" 
    label="温度设置"
    :min="16" 
    :max="30" 
    :step="0.5"
    color="warning"
    show-value
    show-range
    :formatter="(value) => `${value}°C`"
  />
</template>
```

### 带步进点显示

```vue
<template>
  <BaseSlider 
    v-model="rating" 
    label="评分"
    :min="1" 
    :max="5" 
    :step="1"
    color="success"
    show-steps
    show-value
    show-range
  />
</template>
```

### 不同尺寸和颜色

```vue
<template>
  <div class="space-y-4">
    <!-- 小尺寸 -->
    <BaseSlider 
      v-model="value1" 
      label="小尺寸"
      size="sm"
      color="primary"
    />
    
    <!-- 中等尺寸 -->
    <BaseSlider 
      v-model="value2" 
      label="中等尺寸"
      size="md"
      color="success"
    />
    
    <!-- 大尺寸 -->
    <BaseSlider 
      v-model="value3" 
      label="大尺寸"
      size="lg"
      color="danger"
    />
  </div>
</template>
```

### 带错误状态和帮助文本

```vue
<template>
  <BaseSlider 
    v-model="price" 
    label="价格范围"
    :min="0" 
    :max="10000" 
    :step="100"
    required
    :error="priceError"
    help="请选择您的预算范围"
    :formatter="(value) => `￥${value}`"
  />
</template>

<script setup>
import { ref, computed } from 'vue'

const price = ref(0)
const priceError = computed(() => 
  price.value < 100 ? '价格不能低于100元' : ''
)
</script>
```

### 禁用状态

```vue
<template>
  <BaseSlider 
    v-model="readOnlyValue" 
    label="只读滑块"
    disabled
    show-value
    show-range
  />
</template>
```

## 键盘操作

组件支持键盘操作，提升可访问性：

- **左箭头/下箭头**: 减少一个步进值
- **右箭头/上箭头**: 增加一个步进值  
- **Home**: 跳到最小值
- **End**: 跳到最大值

## 触摸支持

组件完全支持触摸设备，在移动端使用体验良好。

## 样式定制

组件使用 Tailwind CSS 类，支持明暗主题切换。所有颜色和样式都会根据当前主题自动调整。

## 注意事项

1. 当 `step` 为 0 时，滑块支持连续滑动
2. 组件会自动限制值在 `min` 和 `max` 范围内
3. 支持无障碍访问，包含适当的 ARIA 属性
4. 在触摸设备上会自动处理触摸事件