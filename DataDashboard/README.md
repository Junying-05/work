# 亚马逊关联视频销售复盘数据看板使用说明

## 打开方式

打开 `amazon-sales-dashboard.html` 即可使用。请保留整个 `amazon-sales-dashboard` 文件夹，不要只单独发送 HTML 文件，因为页面依赖 `_shared/js/` 和 `assets/charts.js` 中的本地图表与 Excel 解析脚本。

## 每月更新数据

1. 打开 `amazon-sales-dashboard.html`。
2. 点击“导入数据”区域的文件选择按钮。
3. 选择最新的 `.xlsx`、`.xls`、`.csv` 或 `.tsv` 文件。
4. 等待状态提示“已导入”。
5. 使用日期、店铺、ASIN、SKU、品类、Creator Name、亚马逊关联视频合作红人等筛选项查看结果。
6. 点击“保存当前看板快照”，可导出一份当前结果的 HTML 快照并发送给其他人查看。

## 推荐字段

看板会自动识别以下字段名：

- `Date` / `日期`
- `Spend` / `花费`
- `Clicks` / `点击`
- `Orders` / `订单量`
- `Sales` / `销售额`
- `店铺` / `Store`
- `ASIN`
- `SKU`
- `品类` / `Category`
- `Creator Name`
- `亚马逊关联视频合作红人`
- `备注`

## 指标口径

- 佣金比例 = `Spend / Sales`
- ROI = `Sales / Spend`
- 转化率 = `Orders / Clicks`
- SKU 估算利润 = `Sales - Spend`

## 大文件提示

几十 MB 的 Excel 文件会在本地浏览器解析，期间页面可能短暂卡顿。建议关闭不必要的浏览器标签页，等待状态提示完成后再操作筛选。
