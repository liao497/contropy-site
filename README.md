# 每日资讯博弈

面向A股宏观与行业研究的晨间投资看板，辅助1—3个月波段观察。看板整合A股、港股通及海外参考市场数据，重点展示市场环境、重大新闻、大宗商品、宏观利率、行业强度、跨市场情绪、风险压力和未来催化。

**在线地址：[https://contropy.org](https://contropy.org)**

> 本项目用于个人研究和功能验证，不构成投资建议、收益承诺或自动交易信号。免费数据源可能存在延迟、限流、修订及授权范围限制。

## 主要功能

- **市场环境**：A股涨跌家数、涨跌停、成交额、风格强弱、集中度、波动、两融与ETF份额等。
- **港股通与海外参考**：南向资金以及美国、日本、韩国、欧洲市场表现。
- **资金流向与活跃度**：展示南向成交净买额、境内两融余额变化、上交所ETF可比份额增减及行业成交占比迁移。ETF份额和板块成交占比只是代理指标，不作为净资金流入金额；北向日净买额停止公开披露后不作估算。
- **未来资金方向**：分别呈现 A 股、港股通和外资配置条件。A 股使用上交所可比境内权益 ETF 份额和沪深融资余额的近 5、10、20 个交易日变化；港股通单独展示南向成交净买额的三个窗口，不能算作 A 股净流向。外资侧展示沪股通近 5、10、20 个有效交易日日均成交额及广义美元指数、美国实际利率、VIX 的多期变化。沪股通成交没有买卖方向，宏观条件不等于实际外资净流入；因此不虚构北向净买额。境外基金发行人网站限制自动抓取和公开再分发，定时看板不再使用该样本。所有结论保留数据窗口、来源和边界。
- **宏观与利率**：国内经济运行、货币条件、利率及海外金融环境。
- **重大新闻**：美国、欧洲、日韩政要及主要央行发言，地缘冲突、原油与航运风险；保留来源、发布时间或首次监测时点。
- **航运要道**：霍尔木兹海峡、曼德海峡与苏伊士运河每日通行船舶、油轮数量和7/28日均值对比。
- **大宗商品**：能源、贵金属、有色、黑色及新能源材料主力连续合约收盘价、日涨跌和近5个交易日涨跌。
- **行业跟踪**：行业RPS、成交占比、波动率、拥挤度和龙头集中度。
- **风险与情绪**：A股、美股、亚洲和欧洲情绪，以及全球波动、信用和金融压力。
- **未来催化**：未来7、30和90日的重要宏观、政策和行业事件。
- **决策优先首页**：先看实际触发的风险、最多3个行业行情线索及下一步确认/失效条件；新闻、商品、情绪和完整指标默认折叠，按需展开。
- **行业行情线索**：基于行业5/20/60日RPS、成交、拥挤度、ATR和回撤，筛选强势延续或超跌修复候选。标记为“待确认”，不等同于已验证投资机会；覆盖不足、过度拥挤或波动过高时不展示。
- **机会保护机制**：只有当前瞻、估值和行情覆盖达到门槛时才生成波段行业Top 3，避免为凑数输出低可信信号。
- **长期归档**：每日保存JSON快照与Markdown日报，便于后续历史比较和复盘。

## 每日更新方式

网站更新不依赖个人电脑或Codex保持在线，全部由GitHub和Cloudflare在云端执行。

```mermaid
flowchart LR
    A[每日 05:37起提前采集<br/>多次幂等重试 · 独立新鲜度守卫<br/>16:30 收盘刷新] --> B[GitHub Actions]
    B --> C[Python采集免费数据]
    C --> D[完整性校验与页面测试]
    D --> E[保存JSON和Markdown归档]
    E --> F[提交到main分支]
    F --> G[Cloudflare自动构建]
    G --> H[更新contropy.org]
```

- 为吸收GitHub托管调度曾出现的长时间排队，晨间任务从北京时间05:37开始，并在06:07、06:37、07:07进行幂等重试；任一版本成功后，其余任务立即跳过。
- 独立新鲜度守卫在07:23、07:43、08:03复核晨报，在17:03、17:23复核收盘版；发现旧数据会自动补跑，最终守卫仍未恢复时建立GitHub告警，恢复后自动关闭。
- 每个自然日16:30执行第二次刷新；交易日使用当天已收盘的A股及国内商品数据，周末和休市日沿用最近已完成交易日行情，并更新海外、新闻、航运和宏观数据。晨间版与下午版分别归档为`.daily`和`.close`文件。
- 目标在每日07:30前提供晨报；A股及国内商品行情使用最近已完成交易日，海外、新闻、航运和宏观指标使用实际采集时已发布的最新有效值。
- 单次采集发布任务最多运行40分钟；若采集期间`main`出现新提交，发布步骤会检查远端快照时间，避免旧日报覆盖新日报，并对仍需发布的快照重新校验后重试推送。
- 核心市场、宏观或构建校验失败时不会发布，新网站继续显示上一份有效日报。收盘版按任务实际执行时的北京时间判断，16:30前不会把当日未完成的行情当作收盘数据。行业免费源单独缺失且已记录原因时，其余已核验指标仍更新；页面暂停行业机会筛选，守卫在北京时间10:03、11:03、12:03继续补跑。恢复后的版本单独归档。
- 同一行情日的免费接口短时失败时，采集器可复用已归档的原始指标并标明原采集时间；板块成交占比在交易所总成交额缺失时统一改用已覆盖行业的成交额合计作分母，同时标明基数。跨行情日不沿用这些数据。
- 采集任务见 [`.github/workflows/daily-dashboard.yml`](.github/workflows/daily-dashboard.yml)，独立守卫见 [`.github/workflows/dashboard-freshness-guard.yml`](.github/workflows/dashboard-freshness-guard.yml)。

## 技术框架

界面颜色、数字排版、信息层级、组件状态和移动端规则统一记录在 [`DESIGN.md`](DESIGN.md)。该文件沿用 [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) 的设计规范组织方式，并针对 A 股红涨绿跌及投资数据可追溯性制定了本项目自己的规则。

| 层级 | 技术 | 用途 |
|---|---|---|
| 页面 | React 19 + TypeScript | 看板组件与指标展示 |
| Web框架 | vinext + Vite 8 | 服务端渲染、构建和资源打包 |
| 托管 | Cloudflare Workers | 正式网站运行与全球分发 |
| 采集 | Python 3.11 + AKShare + pandas + requests | 免费数据源采集、整理和计算 |
| 自动化 | GitHub Actions | 每个自然日定时采集、校验、归档和提交 |
| 数据存储 | JSON + Markdown + Git | 当前快照、不可覆盖的历史快照和日报 |

当前版本不依赖常驻数据库；页面在构建时读取 [`data/current-snapshot.json`](data/current-snapshot.json)。每次新快照提交到`main`后，Cloudflare自动重新构建网站。

行业线索筛选阈值是可解释的观察规则，尚未完成收益回测。风险首页只统计实际触发项；相对排名本身不构成“拥挤风险”，需要同时出现异常放量。每项行情显示自身实际数据日，避免把滞后数据误认为当日数据。

## 本地运行

环境要求：

- Node.js `>=22.13.0`
- Python `>=3.11`

安装与启动：

```bash
git clone https://github.com/liao497/contropy-site.git
cd contropy-site

npm ci
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-data.txt

npm run dev
```

开发服务器启动后，按终端显示的本地地址访问看板。

## 数据采集与验证

手动采集指定报告日：

```bash
python scripts/collect-free-daily.py \
  --date YYYY-MM-DD \
  --output data/current-snapshot.json \
  --revision local
```

验证当前快照与页面：

```bash
npm run validate:snapshot
npm run lint
npm test
```

归档已经校验的快照：

```bash
npm run archive:report -- data/current-snapshot.json .
```

归档文件默认不可覆盖。同一报告日需要修订时，应使用新的`run.revision_id`。

## 项目结构

```text
app/                         看板页面、组件与样式
data/current-snapshot.json   网站当前展示的数据
data/snapshots/              按年/月保存的历史JSON快照
data/schema/                 快照JSON Schema
reports/daily/               按年/月保存的Markdown日报
scripts/                     数据采集、校验与归档脚本
docs/                        指标字典、数据契约和数据源研究
tests/                       页面渲染与归档测试
worker/                      Cloudflare Worker入口
```

## 指标与数据源文档

- [指标字典](docs/indicator-dictionary-v1.md)
- [数据契约](docs/data-contract-v1.md)
- [免费数据源矩阵](docs/free-source-matrix-v2.md)
- [免费数据源验证记录](docs/free-source-validation-2026-08-19.md)
- [Cloudflare与GitHub部署说明](docs/cloudflare-github-deployment.md)

## 部署

生产环境已经连接GitHub `main`分支。合并到`main`后，Cloudflare会自动执行构建并更新 [contropy.org](https://contropy.org)。如需使用本地Wrangler账户手动发布：

```bash
npm run deploy
```

不要把Cloudflare令牌、第三方API Key或其他密钥提交到仓库。

## 联系方式

[liao497@126.com](mailto:liao497@126.com)

## 数据使用说明

“免费数据源”仅表示当前不收取接口调用费，不代表上游行情、指数或宏观数据可以不受限制地商用或再分发。公开部署、商业使用或自动交易前，应分别核验数据许可、指数版权、接口条款和时效性。

## 开源许可

本仓库的源代码及原创软件文档采用 [MIT License](LICENSE) 开源许可。

MIT License 不覆盖第三方行情、新闻、指数等内容，也不覆盖 `data/current-snapshot.json`、`data/snapshots/` 和 `reports/daily/` 中的数据快照及日报。上述材料可能受各上游提供方的版权、数据库权利和使用条款约束；本仓库不对第三方材料授予任何额外权利。
