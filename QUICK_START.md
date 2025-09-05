# 快速启动指南

## 项目简介

这是一个基于 Vue 3 + TypeScript + Tauri 开发的现代化记账应用，具有以下特性：

- 🎨 现代化UI设计，支持响应式布局
- 📱 同时支持PC端和移动端体验
- 💰 完整的记账功能（支出、收入、转账）
- 📊 丰富的统计图表和数据分析
- 🏦 多账户管理
- 🏷️ 自定义分类管理
- 🔐 用户认证和数据安全

## 技术栈

- **前端框架**: Vue 3 + Composition API
- **开发语言**: TypeScript
- **构建工具**: Vite
- **UI框架**: Tailwind CSS
- **状态管理**: Pinia
- **路由管理**: Vue Router
- **图表库**: Chart.js + vue-chartjs
- **HTTP客户端**: Axios
- **日期处理**: Day.js
- **桌面应用**: Tauri

## 快速开始

### 1. 环境要求

- Node.js >= 16.0.0
- pnpm >= 7.0.0 (推荐) 或 npm >= 8.0.0
- Rust >= 1.70.0 (用于Tauri)

### 2. 安装依赖

```bash
# 使用 pnpm (推荐)
pnpm install

# 或使用 npm
npm install
```

### 3. 开发环境启动

```bash
# 启动前端开发服务器
pnpm dev

# 或启动Tauri桌面应用
pnpm tauri dev
```

应用将在 `http://localhost:1420` 启动。

### 4. 构建项目

```bash
# 构建前端项目
pnpm build

# 构建桌面应用
pnpm tauri build
```

## 项目结构

```
src/
├── api/              # API接口定义
│   ├── auth.ts       # 认证相关接口
│   ├── account.ts    # 账户管理接口
│   ├── bill.ts       # 账单管理接口
│   ├── category.ts   # 分类管理接口
│   └── statistics.ts # 统计数据接口
├── components/       # 通用组件
│   ├── Layout/       # 布局组件
│   ├── BaseButton.vue
│   ├── BaseInput.vue
│   ├── BaseSelect.vue
│   ├── BaseModal.vue
│   ├── BillCard.vue
│   ├── BillForm.vue
│   ├── AccountCard.vue
│   ├── CategoryCard.vue
│   ├── StatisticsCard.vue
│   ├── ChartCard.vue
│   └── LoadingSpinner.vue
├── stores/           # Pinia状态管理
│   ├── auth.ts       # 认证状态
│   ├── bill.ts       # 账单状态
│   ├── account.ts    # 账户状态
│   ├── category.ts   # 分类状态
│   └── statistics.ts # 统计状态
├── types/            # TypeScript类型定义
│   ├── index.ts      # 主要类型定义
│   └── env.d.ts      # 环境变量类型
├── utils/            # 工具函数
│   ├── index.ts      # 通用工具函数
│   ├── request.ts    # HTTP请求封装
│   └── constants.ts  # 应用常量
├── views/            # 页面组件
│   ├── LoginView.vue
│   ├── RegisterView.vue
│   ├── HomeView.vue
│   ├── StatisticsView.vue
│   ├── AssetsView.vue
│   └── ProfileView.vue
├── router/           # 路由配置
│   └── index.ts
├── css/              # 样式文件
│   └── index.css
├── App.vue           # 根组件
└── main.ts           # 应用入口
```

## 功能模块

### 1. 用户认证
- 用户注册和登录
- Token自动刷新
- 路由权限控制

### 2. 账单管理
- 添加支出、收入、转账记录
- 账单列表查看和搜索
- 账单编辑和删除
- 分页和筛选功能

### 3. 账户管理
- 多账户支持（银行卡、现金、支付宝等）
- 账户余额自动计算
- 账户类型统计

### 4. 分类管理
- 自定义收支分类
- 二级分类支持
- 分类图标和颜色自定义

### 5. 统计分析
- 收支趋势图表
- 分类统计饼图
- 月度对比分析
- 资产概览

## 开发说明

### 代码规范
- 使用 TypeScript 严格模式
- 遵循 Vue 3 Composition API 最佳实践
- 组件采用 `<script setup>` 语法
- 使用 ESLint 和 Prettier 格式化代码

### 状态管理
- 使用 Pinia 进行状态管理
- 每个功能模块独立的 store
- 支持数据持久化

### 样式规范
- 使用 Tailwind CSS 工具类
- 响应式设计，适配移动端
- 统一的设计语言和色彩规范

### API 接口
- RESTful API 设计
- 统一的错误处理
- 请求拦截器自动添加认证头

## 部署说明

### 前端部署
1. 运行 `pnpm build` 构建项目
2. 将 `dist` 目录部署到静态服务器
3. 配置 Nginx 反向代理（可选）

### 桌面应用
1. 运行 `pnpm tauri build` 构建应用
2. 在 `src-tauri/target/release/bundle` 目录找到安装包
3. 分发对应平台的安装包

## 后端接口

本项目需要配合后端API使用，接口文档参考：

- 认证接口：`/api/auth/*`
- 账单接口：`/api/bills/*`
- 账户接口：`/api/accounts/*`
- 分类接口：`/api/categories/*`
- 统计接口：`/api/statistics/*`

默认API地址：`http://localhost:3000/api`

可以通过环境变量 `VITE_API_BASE_URL` 修改API地址。

## 常见问题

### Q: 如何修改API地址？
A: 在项目根目录创建 `.env.local` 文件，添加：
```
VITE_API_BASE_URL=https://your-api-domain.com/api
```

### Q: 如何添加新的分类？
A: 在个人设置页面的分类管理中可以添加和编辑分类。

### Q: 数据如何导出？
A: 在个人设置页面提供数据导出功能。

### Q: 如何切换主题？
A: 目前支持浅色主题，深色主题功能可在后续版本中添加。

## 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发送邮件至：your-email@example.com

---

感谢使用记账助手！🎉
