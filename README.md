# Zero Telegram Bot

> Zero Labs 全能 Telegram 机器人 — 代码健康 + 量化信号 + Pro 激活

## 部署

### 1. 创建 Bot

在 Telegram 找 [@BotFather](https://t.me/BotFather)，发送:
```
/newbot
```
按提示设置名称和用户名，拿到 token。

### 2. 启动

```bash
npm install
ZERO_BOT_TOKEN=123456:ABC-DEF1234gh npm start
```

### 3. 推荐: 设为系统服务

```powershell
# Windows Task Scheduler 或 NSSM 保持后台运行
```

## 命令

| 命令 | 功能 |
|------|------|
| `/start` | 欢迎 + 命令列表 |
| `/health` | 代码健康分析（发送文件或粘贴代码） |
| `/crypto` | 量化交易持仓状态 |
| `/pro` | 购买 Pro 激活码 |
| `/pay_pulse` 等 | 获取特定产品激活码 |

## 自动分析

- 发送 `.ts/.js` 文件 → 自动分析
- 粘贴代码片段（>20 字符，含 function/const 等关键词）→ 自动分析
