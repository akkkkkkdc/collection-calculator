# 藏品推演 APP

基于 Ionic 8 + React 18 + TypeScript 的藏品数量推演计算工具，输入各项参数自动枚举所有合法方案，并计算对应总价。

适用于游戏藏品（如数字藏品、NFT等）的批量规划与成本推演。

---

## 功能特性

- **智能枚举** — 自动枚举满足 `a × n = k` 严格公式的所有整数组合（紫/金/红）
- **双模式输出** — 主选（严格满足公式）+ 次选（宽松满足公式）
- **实时校验** — 输入参数即时计算，方案卡片点击展开详情
- **自定义默认均格** — 蓝/红均格可设置默认值，无需每次重复输入
- **深色主题** — 专为移动端设计的暗色 UI，护眼且省电

---

## 公式规则

| 颜色 | 单价 | 规则 |
|:----:|:----:|------|
| 紫 | 0 | 必须满足 `k-0.1 < b ≤ k` |
| 金 | 30,000 | 必须满足 `k-0.1 < b ≤ k` |
| 红 | 150,000 | 必须满足 `k-0.1 < b ≤ k` |
| 格费 | 1,000/格 | — |

其中 `b = a × n`（a = 均格，n = 数量，k = 四舍五入取整）

---

## 输入参数

| 参数 | 必填 | 说明 |
|:----|:----:|:-----|
| 总藏品数 | ✅ | 总数量 = 紫 + 金 + 红 + 白绿 + 蓝 |
| 格子区间 | ✅ | 总格范围（起 ~ 止） |
| 白绿总格 / 均格 | ✅ | 白绿数据 |
| 蓝数量 / 均格 | ✅ / ❌ | 均格有默认值 3.5 |
| 紫均格 | ✅ | — |
| 金均格 | ✅ | — |
| 红均格 | ❌ | 有默认值 5.0 |

---

## 技术栈

- **框架**：Ionic 8 + React 18 + TypeScript
- **打包**：Capacitor（Android APK）
- **构建**：Vite
- **样式**：CSS Modules

---

## 开发

```bash
# 安装依赖
npm install

# 开发预览
npm run dev

# 构建 Web 产物
npm run build

# 同步到 Android
npx cap sync android

# 打包 APK
cd android && ./gradlew assembleDebug
```

APK 输出位置：`android/app/build/outputs/apk/debug/app-debug.apk`

---

## 项目结构

```
src/
├── App.tsx              # 路由入口
├── main.tsx             # 渲染入口
├── logic/
│   └── calculator.ts    # 核心枚举计算逻辑
├── pages/
│   ├── Home.tsx/css    # 输入页（主页面）
│   ├── Results.tsx/css # 结果页
│   └── Settings.tsx/css# 设置页（蓝/红均格默认值）
└── utils/
    └── storage.ts       # 本地存储（默认均格）
```

---

## License

MIT
