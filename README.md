# 1258 碳循环计算器

[在线使用](https://1258cloop.pages.dev/) · [查看示例](https://1258cloop.pages.dev/result?example=1)

中文单页应用，可估算每日消耗、比较三类碳水日，并按可食重量查询 24 种食物的营养数据。计算在浏览器内完成，无需账户和后端。

## 本地使用

在 Node.js 环境中，使用仓库的锁文件安装依赖。开发时使用以下命令。

```sh
npm ci
npm run dev
```

打开终端给出的网址，通常是 `http://localhost:5173/`。仓库根目录的 `index.html` 需要 Vite 处理。

| 命令 | 用途 |
| --- | --- |
| `npm test -- --run` | 运行一次全部 Vitest 测试 |
| `npm run test:layout` | 在 4 种屏宽下检查连续点击、食物筛选、输入校验和计划切换时的位置变化 |
| `npm run typecheck` | 检查应用、测试和构建配置的 TypeScript 类型 |
| `npm run build` | 先检查类型，再将生产构建写入 `dist/` |
| `npm run preview` | 在本地预览生产构建，默认端口 4173 |

布局测试使用 Node.js 20 或更高版本。首次运行前用 `npx playwright install chromium --only-shell` 安装测试浏览器。测试会自动在本机 4175 端口启动临时服务。若需复测 WebKit，可运行 `npx playwright install webkit` 和 `npm run test:layout -- --browser=webkit`。

## 页面和数据

- 首页 `/` 可以进入计算器或查看示例。`/#foods` 支持分类、别名搜索、排序、分页及按实际重量换算。每行可以打开原始数据来源。
- 计算器 `/calculator` 初次打开时填入示例。请先修改为自己的信息。调整活动水平只会改变消耗估算，调整体重和营养系数会改变摄入估算。
- 计划页 `/result` 可点选星期，查看每日热量与营养素。等量碳水换算可选择 25 g、50 g 或当天全部碳水。三种食物是替代示例，不能相加当作食谱。
- 示例 `/result?example=1` 独立于个人计划。生成个人计划后，浏览器只保存输入。再次打开时从有效输入重新计算，清除记录会移除本地输入。
- 使用说明 `/disclaimer` 列出公式、数据来源、适用范围与局限。

## 计算依据

静息能量消耗使用 [Mifflin–St Jeor 简化公式](https://pubmed.ncbi.nlm.nih.gov/2305711/)，兼容旧版 JSON 字段名 `bmr`。估算总消耗为静息能量消耗乘以项目预设的活动系数。营养目标由体重乘以所选系数得到。旧版输入字段 `bodyType` 和 `trainingLevel` 仅作为选择碳水、蛋白质系数的兼容键。

| 日类型 | 天数 | 占全周碳水 | 占全周脂肪 |
| --- | ---: | ---: | ---: |
| 高碳 | 2 | 50% | 15% |
| 中碳 | 3 | 35% | 35% |
| 低碳 | 2 | 15% | 50% |

蛋白质每天相等。按每克碳水 4 kcal、蛋白质 4 kcal、脂肪 9 kcal 计算热量。日均摄入按周总量除以 7 计算。导出的 `energyBalance` 为日均摄入减去估算的每日总消耗。能量差为负不代表此摄入量适合个人。结果页与导出会标注低摄入、无估算缺口和公式适用年龄等提醒。

食物速查和计划换算共用 [食物数据](src/config/foods.ts)。数据来自[中国疾控中心营养与健康所](https://nlc.chinanutri.cn/fq/)和 [USDA FoodData Central](https://fdc.nal.usda.gov/)。能量以来源值为准，单位换算采用 [1 kcal = 4.184 kJ](https://www.nist.gov/glossary-term/19621)。食物图片由 AI 生成，仅作为识别示意。中国食物成分表的[原始条目](https://nlc.chinanutri.cn/fq/foodinfo/287.html)声明未经许可不得用于商业目的。

本工具面向 18–80 岁成年人，系数与周分配是规划模板，无法替代医疗或个体化营养建议。未成年人及孕期、哺乳期人群不适用。

## Cloudflare Pages 与其他静态托管

1. 连接 Git 仓库，选择需要部署的分支。构建命令填 `npm run build`，输出目录填 `dist`，根目录为项目根目录。也可以在本地构建后直接上传 `dist/` 的内容。
2. 使用 [Cloudflare Pages 原生 SPA 回退](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)，保留根目录的 `index.html`，不放置顶层 `404.html`。在其他托管服务上请将未知页面路径回退到 `index.html`。
3. 设置 `VITE_SITE_URL` 为公开站点根地址。构建时优先用它生成站点地图，未设置时读取 `CF_PAGES_URL`。本项目的预览域名统一指向 `1258cloop.pages.dev`。两者都没有时跳过生成。个人结果页不列入站点地图。
4. 部署后检查 `/calculator`、`/result` 和 `/disclaimer` 直达及刷新，确认表单、静态图片、食物来源和导出操作可用。
