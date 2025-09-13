# BasePagination 分页组件使用说明

## 组件概述

`BasePagination` 是一个通用的分页组件，提供了完整的分页功能，包括页码显示、上下页导航、以及智能的页码省略显示。

## Props 属性

| 属性名 | 类型 | 默认值 | 必填 | 说明 |
|--------|------|--------|------|------|
| `currentPage` | `number` | `1` | 是 | 当前页码 |
| `pageSize` | `number` | `20` | 是 | 每页显示数量 |
| `total` | `number` | `0` | 是 | 总数据条数 |
| `totalPages` | `number` | `0` | 是 | 总页数 |

## Events 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| `page-change` | `page: number` | 页码改变时触发，参数为新的页码 |

## 基本用法

```vue
<template>
  <div>
    <!-- 数据列表 -->
    <div class="data-list">
      <!-- 您的数据内容 -->
    </div>
    
    <!-- 分页组件 -->
    <BasePagination
      :current-page="pagination.page"
      :page-size="pagination.pageSize"
      :total="pagination.total"
      :total-pages="pagination.totalPages"
      @page-change="handlePageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BasePagination from '@/components/BasePagination.vue'

// 分页数据
const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0
})

// 处理页码改变
function handlePageChange(page: number) {
  pagination.value.page = page
  // 重新加载数据
  loadData()
}

// 加载数据的函数
async function loadData() {
  // 您的数据加载逻辑
  const result = await fetchData({
    page: pagination.value.page,
    pageSize: pagination.value.pageSize
  })
  
  // 更新分页信息
  pagination.value.total = result.total
  pagination.value.totalPages = Math.ceil(result.total / pagination.value.pageSize)
}
</script>
```

## 页码显示逻辑

组件采用智能的页码显示策略：

1. **总页数 ≤ 7页**：显示所有页码
   ```
   [1] [2] [3] [4] [5] [6] [7]
   ```

2. **当前页在前4页**：显示前5页
   ```
   [1] [2] [3] [4] [5] ... 100
   ```

3. **当前页在后4页**：显示后5页
   ```
   1 ... [96] [97] [98] [99] [100]
   ```

4. **当前页在中间**：显示当前页前后各2页
   ```
   1 ... [48] [49] [50] [51] [52] ... 100
   ```

## 样式说明

组件使用了项目的主题系统，包括：

- `text-text-muted`：次要文本颜色
- `text-text-secondary`：二级文本颜色
- `bg-info-bg`：当前页背景色
- `hover:bg-info-hover`：悬停状态背景色
- `border-gray-200`：边框颜色

## 特性

1. **响应式设计**：适配不同屏幕尺寸
2. **无障碍支持**：按钮状态管理和键盘导航
3. **智能页码**：根据总页数智能显示页码
4. **状态管理**：禁用状态的上下页按钮
5. **TypeScript支持**：完整的类型定义

## 注意事项

1. 只有当 `totalPages > 1` 时，分页组件才会显示
2. 页码从1开始计算
3. 组件会自动处理边界情况（第一页、最后一页）
4. 确保传入的 `totalPages` 值正确，建议使用 `Math.ceil(total / pageSize)` 计算

## 在项目中的使用

该组件已经在以下页面中使用：

- `BillListView.vue`：账单查询页面的分页
- 可以在其他需要分页的页面中复用，如账户管理、分类管理等

通过抽离分页逻辑，提高了代码的复用性和维护性。