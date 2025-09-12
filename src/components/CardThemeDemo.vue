<template>
  <div class="space-y-6 p-6">
    <h2 class="text-2xl font-bold text-text-primary mb-6">卡片主题配色示例</h2>
    
    <!-- 基础卡片 -->
    <section>
      <h3 class="text-lg font-semibold text-text-secondary mb-3">基础卡片</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <!-- 使用自定义 card 类 -->
        <div class="card p-4">
          <h4 class="font-medium text-text-primary mb-2">标准卡片</h4>
          <p class="text-text-muted text-sm">使用 .card 类的基础卡片样式</p>
        </div>
        
        <!-- 使用 Tailwind 组合类 -->
        <div class="bg-card-background border border-card-border rounded-lg shadow-[0_1px_3px_0_var(--color-card-shadow)] p-4 hover:shadow-[0_4px_6px_-1px_var(--color-card-hover-shadow)] hover:bg-card-hover-bg transition-all duration-200">
          <h4 class="font-medium text-text-primary mb-2">Tailwind 组合</h4>
          <p class="text-text-muted text-sm">使用 Tailwind 类组合的卡片</p>
        </div>
        
        <!-- 交互式卡片 -->
        <div class="card p-4 cursor-pointer hover:animate-card-hover">
          <h4 class="font-medium text-text-primary mb-2">交互式卡片</h4>
          <p class="text-text-muted text-sm">带悬停动画效果</p>
        </div>
      </div>
    </section>
    
    <!-- 状态卡片 -->
    <section>
      <h3 class="text-lg font-semibold text-text-secondary mb-3">状态卡片</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- 成功状态 -->
        <div class="card card-success p-4">
          <div class="flex items-center mb-2">
            <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
            </svg>
            <h4 class="font-medium">成功</h4>
          </div>
          <p class="text-sm">操作已成功完成</p>
        </div>
        
        <!-- 警告状态 -->
        <div class="card card-warning p-4">
          <div class="flex items-center mb-2">
            <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
            </svg>
            <h4 class="font-medium">警告</h4>
          </div>
          <p class="text-sm">请注意此操作</p>
        </div>
        
        <!-- 错误状态 -->
        <div class="card card-error p-4">
          <div class="flex items-center mb-2">
            <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
            <h4 class="font-medium">错误</h4>
          </div>
          <p class="text-sm">操作失败</p>
        </div>
        
        <!-- 信息状态 -->
        <div class="card card-info p-4">
          <div class="flex items-center mb-2">
            <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
            </svg>
            <h4 class="font-medium">信息</h4>
          </div>
          <p class="text-sm">重要提示信息</p>
        </div>
      </div>
    </section>
    
    <!-- 高级卡片示例 -->
    <section>
      <h3 class="text-lg font-semibold text-text-secondary mb-3">高级卡片示例</h3>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- 数据卡片 -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-lg font-semibold text-text-primary">数据统计</h4>
            <span class="px-2 py-1 bg-card-success-bg text-card-success-text text-xs rounded-full border border-card-success-border">
              +12%
            </span>
          </div>
          <div class="text-3xl font-bold text-text-primary mb-2">¥12,345</div>
          <p class="text-text-muted text-sm">较上月增长</p>
        </div>
        
        <!-- 操作卡片 -->
        <div class="card p-6 cursor-pointer hover:animate-card-hover">
          <div class="flex items-center justify-between">
            <div>
              <h4 class="text-lg font-semibold text-text-primary mb-2">快速操作</h4>
              <p class="text-text-muted text-sm">点击执行相关操作</p>
            </div>
            <svg class="w-6 h-6 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
          </div>
        </div>
      </div>
    </section>
    
    <!-- 响应式示例 -->
    <section>
      <h3 class="text-lg font-semibold text-text-secondary mb-3">响应式卡片</h3>
      <div class="card p-4 md:p-6 lg:p-8">
        <h4 class="text-lg font-semibold text-text-primary mb-2">响应式内边距</h4>
        <p class="text-text-muted">
          此卡片在不同屏幕尺寸下使用不同的内边距：
          小屏幕 (p-4)，中等屏幕 (md:p-6)，大屏幕 (lg:p-8)
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
// 这个组件展示了所有新的卡片主题配色的使用方法
</script>