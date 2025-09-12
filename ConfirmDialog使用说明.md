# ConfirmDialog 确认弹窗组件使用说明

## 概述

`ConfirmDialog` 是一个自定义的确认弹窗组件，用于替换原生的 `confirm()` 方法，提供更好的用户体验和样式一致性。

## 组件特性

- 🎨 **一致的设计风格**：与项目整体 UI 保持一致
- 🎯 **多种类型**：支持 `info`、`warning`、`danger`、`success` 四种类型
- 📱 **响应式设计**：支持移动端和桌面端
- ⚡ **易于使用**：提供简单的 API，类似原生 `confirm`
- 🔧 **高度可定制**：支持自定义标题、内容、按钮文字等

## 安装和导入

确认弹窗组件已经创建在 `src/components/ConfirmDialog.vue`，并提供了便捷的调用函数 `$confirm`。

```typescript
import { $confirm } from '@/utils/confirm'
```

## 基本用法

### 简单确认

```typescript
const confirmed = await $confirm('确定要删除这个项目吗？')
if (confirmed) {
  // 用户点击了确定
  console.log('用户确认删除')
} else {
  // 用户点击了取消
  console.log('用户取消删除')
}
```

### 带配置的确认

```typescript
const confirmed = await $confirm({
  title: '删除账户',
  message: '确定要删除账户 "张三的账户" 吗？此操作无法撤销。',
  type: 'danger',
  confirmText: '删除',
  cancelText: '取消'
})

if (confirmed) {
  // 执行删除操作
  await deleteAccount()
}
```

## API 参考

### 配置选项 (ConfirmOptions)

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `title` | `string` | `'确认'` | 弹窗标题 |
| `message` | `string` | - | 弹窗内容文字 |
| `type` | `'info' \| 'warning' \| 'danger' \| 'success'` | `'warning'` | 弹窗类型，影响图标和按钮颜色 |
| `confirmText` | `string` | `'确定'` | 确认按钮文字 |
| `cancelText` | `string` | `'取消'` | 取消按钮文字 |
| `showCancel` | `boolean` | `true` | 是否显示取消按钮 |
| `showIcon` | `boolean` | `true` | 是否显示图标 |

### 类型说明

- `info`: 信息类型，蓝色主题
- `warning`: 警告类型，黄色主题  
- `danger`: 危险类型，红色主题
- `success`: 成功类型，绿色主题

## 使用示例

### 删除确认

```typescript
async function handleDeleteAccount(account: Account) {
  const confirmed = await $confirm({
    title: '删除账户',
    message: `确定要删除账户 "${account.name}" 吗？此操作无法撤销。`,
    type: 'danger',
    confirmText: '删除',
    cancelText: '取消'
  })
  
  if (confirmed) {
    try {
      await accountStore.deleteAccount(account.id)
      // 删除成功的处理
    } catch (error) {
      console.error('删除账户失败:', error)
    }
  }
}
```

### 保存确认

```typescript
async function handleSaveChanges() {
  const confirmed = await $confirm({
    title: '保存更改',
    message: '检测到未保存的更改，是否保存？',
    type: 'info',
    confirmText: '保存',
    cancelText: '不保存'
  })
  
  if (confirmed) {
    await saveChanges()
  }
}
```

### 简单提示

```typescript
async function handleLogout() {
  const confirmed = await $confirm({
    title: '退出登录',
    message: '确定要退出登录吗？',
    type: 'warning'
  })
  
  if (confirmed) {
    await logout()
  }
}
```

## 与原生 confirm 的对比

| 特性 | 原生 confirm | ConfirmDialog |
|------|-------------|---------------|
| 样式定制 | ❌ 不支持 | ✅ 完全可定制 |
| 移动端适配 | ❌ 体验差 | ✅ 响应式设计 |
| 图标支持 | ❌ 无图标 | ✅ 多种图标 |
| 动画效果 | ❌ 无动画 | ✅ 平滑动画 |
| 品牌一致性 | ❌ 系统样式 | ✅ 项目风格一致 |
| 可访问性 | ❌ 有限 | ✅ 键盘导航支持 |

## 注意事项

1. **异步调用**：`$confirm` 返回 Promise，需要使用 `await` 或 `.then()`
2. **布尔返回值**：确认返回 `true`，取消返回 `false`
3. **错误处理**：建议在调用删除等危险操作时添加 try-catch
4. **用户体验**：重要操作建议使用 `danger` 类型并提供清晰的描述

## 更新记录

- ✅ 已替换 `AssetsView.vue` 中的原生 confirm
- ✅ 已替换 `AccountManageView.vue` 中的原生 confirm  
- ✅ 已替换 `CategoryManageView.vue` 中的原生 confirm

所有页面的确认操作现在都使用新的 `ConfirmDialog` 组件，提供一致的用户体验。