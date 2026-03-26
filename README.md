# BillReco

## 简介

这是一个记账app的前端项目，拥有现代化设计的用户界面，和自适应PC端和移动端的布局；支持多种功能，包括记账、分类管理、账户管理、查询统计等。

## 功能点

- 核心：记账，支持输入金额、支持填写备注，支持选择分类，支持修改账单时间，支持选择账户。
- 账单分类：一共三类
  1. 支出
  2. 收入
  3. 转账：指的是从账户1转账到账户2的记录
- 分类管理，支持一级和二级分类
- 账户：支持新增不同的账户，最常见的使用场景就是，一个银行卡建一个账户
- 查询功能：支持检索分类/备注，查询结果分两部分展示：
  1. 统计信息：一共检索出 x 条账单，支出 xx 元 收入 xx 元
  2. 账单明细记录
- 统计功能：支持查看统计信息。一共两大块
  - 按月份进行统计，统计维度有以下几种
    - 支出、收入、结余
    - 一级分类
  - 查看整体概览数据
    - 显示总资产数值
    - 所有资产整体概览：按账户分类
    - 近7天的趋势
- 支持账号注册和登录，必须要登录后才能使用

## 页面设计

一共分四个大模块：

- 首页：展示简单的本月支出/收入信息，以及最近的账单，以及新增账单入口
- 统计页面：详细展示统计信息
- 资产页面：展示资产情况，支持账户管理
- 我的页面：支持对账号进行设置，和一些其他应用的设置

## 技术栈

前后端分离，前端项目使用 vue + Typescript + vite 实现。

实现要求：

模块化设计，各个功能之间模块划分清晰，易于维护。组件位于 `src/components` 目录下，页面位于 `src/views` 目录下。

前后端分离的项目，封装一个单独的工具来统一管理对后端接口的请求，接口为  restful 风格。


## 开发

1. 修改 apk 版本号，修改下面配置文件中的 version 字段

```
src-tauri\tauri.conf.json
```

2. 构建应用

```
pnpm tauri android build
```

如果编译失败，提示

```
Creation symbolic link is not allowed for this system.
```

表明是权限不够，使用管理员权限重新执行编译命令即可。

构建完后apk包在 `src-tauri\gen\android\app\build\outputs\apk\universal\release` 目录下。

如：

E:\code\rust\tauri\billreco\src-tauri\gen\android\app\build\outputs\apk\universal\release

3. 手动签名

先进入到签名工具路径下

```
cd C:\Users\Jachin\AppData\Local\Android\Sdk\build-tools\36.0.0
```

把打包好的未签名的 apk 复制过来，执行下面的命令


```
.\apksigner.bat sign --ks upload-keystore.jks --ks-key-alias upload --out app-signed.apk app-universal-release-unsigned.apk
```

4. 验证签名(可选)

用到 keytool，先进入都 keytool 的路径下

```
cd D:\Program Files\Android Studio\jbr\bin
```

然后把已经签名的 apk 包复制过来，执行下面命令

```
keytool -printcert -jarfile app-signed.apk
```




## 更新日志

v1.2.7

- 优化账单备注过长导致布局挤压问题
- 修复主页每月月末当天的账单不显示的问题

v1.2.8

- 优化内网检测，提升启动速度