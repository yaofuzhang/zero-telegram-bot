/**
 * Zero Labs Telegram Bot
 * 命令: /start /health /crypto /pro /pay
 */

const { Bot } = require('grammy');
const { analyze } = require('zero-code-analyzer');

const TOKEN = process.env.ZERO_BOT_TOKEN;
if (!TOKEN) {
  console.error('请设置 ZERO_BOT_TOKEN 环境变量');
  console.error('用法: ZERO_BOT_TOKEN=xxx:yyy npm start');
  process.exit(1);
}

const bot = new Bot(TOKEN);

// ─── /start ────────────────────────────────────────

bot.command('start', async (ctx) => {
  await ctx.reply(
    `👋 *Zero Labs Bot*

可用命令:
/health — 分析代码健康（发送代码文件或粘贴片段）
/crypto — 查看量化交易状态
/pro — 购买 Pro 激活码（¥9.9 永久）
/help — 帮助

*Zero Labs · 代码质量 × 量化交易*`,
    { parse_mode: 'Markdown' }
  );
});

// ─── /help ─────────────────────────────────────────

bot.command('help', async (ctx) => {
  await ctx.reply(
    `*帮助*

1️⃣ 发送代码文件（.ts/.js/.py）→ 自动分析健康报告
2️⃣ 粘贴代码片段 → 即时分析
3️⃣ /crypto → 量化交易持仓状态
4️⃣ /pro → 购买激活码`

    + '\n\n' + [
      'VS Code 扩展矩阵:',
      '• Code Pulse — 健康仪表盘',
      '• Code Lens — 内联指标',
      '• Code Flow — 调用图',
      '• Code Snap — 截图美化',
      '• Code Doc — 智能注释',
      '',
      '下载: github.com/yaofuzhang',
      'Pro 页面: yaofuzhang.github.io/zerolabs-ext/pro/',
    ].join('\n'),
    { parse_mode: 'Markdown' }
  );
});

// ─── /health ───────────────────────────────────────

bot.command('health', async (ctx) => {
  await ctx.reply(
    '📊 请发送代码文件（.ts/.js/.tsx/.jsx）或直接粘贴代码片段，我来分析健康度。\n\n' +
    '支持: 圈复杂度 · 行数统计 · TODO追踪 · 健康评分',
  );
});

// ─── /crypto ───────────────────────────────────────

bot.command('crypto', async (ctx) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const hb = path.resolve('C:/Users/Administrator/projects/quant-trading/crypto_heartbeat.txt');

    if (fs.existsSync(hb)) {
      const data = fs.readFileSync(hb, 'utf-8').trim();
      const lines = data.split('\n').slice(-10);
      await ctx.reply(
        `🤖 *量化交易状态*\n\n\`\`\`\n${lines.join('\n')}\n\`\`\``,
        { parse_mode: 'Markdown' }
      );
    } else {
      await ctx.reply('📡 量化交易模块暂未运行');
    }
  } catch (e) {
    await ctx.reply('📡 量化交易模块暂未连接');
  }
});

// ─── /pro ──────────────────────────────────────────

bot.command('pro', async (ctx) => {
  await ctx.reply(
    `🛒 *Zero Labs Pro · ¥9.9 永久买断*

选择产品:
/pay\_pulse — Code Pulse 文件健康仪表盘
/pay\_lens — Code Lens 代码内联指标
/pay\_flow — Code Flow 函数调用图
/pay\_snap — Code Snap 代码截图美化
/pay\_doc — Code Doc 智能注释生成
/pay\_all — 全家桶 ¥49.9（5 合 1）

或直接访问: yaofuzhang.github.io/zerolabs-ext/pro/`,
    { parse_mode: 'Markdown' }
  );
});

// ─── /pay_* ────────────────────────────────────────

const PRODUCTS = {
  pulse: 'Code Pulse',
  lens: 'Code Lens',
  flow: 'Code Flow',
  snap: 'Code Snap',
  doc: 'Code Doc',
  all: '全家桶',
};

for (const [key, name] of Object.entries(PRODUCTS)) {
  bot.command(`pay_${key}`, async (ctx) => {
    const code = generateKey(key);
    await ctx.reply(
      `🛒 *${name} Pro · ¥${key === 'all' ? '49.9' : '9.9'} 永久*

激活码: \`${code}\`

*使用方式:*
1. 打开 VS Code 插件
2. Ctrl+Shift+P → 激活 Pro
3. 粘贴激活码
4. 完成 ✅

*在线购买:* yaofuzhang.github.io/zerolabs-ext/pro/`,
      { parse_mode: 'Markdown' }
    );
  });
}

// ─── 处理代码文件 ──────────────────────────────────

bot.on(':document', async (ctx) => {
  const doc = ctx.message.document;
  const fileName = doc.file_name || 'unknown';
  const ext = fileName.split('.').pop()?.toLowerCase();

  if (!['ts', 'tsx', 'js', 'jsx', 'py'].includes(ext || '')) {
    await ctx.reply('⚠️ 仅支持 .ts/.tsx/.js/.jsx/.py 文件');
    return;
  }

  try {
    const file = await ctx.getFile();
    const fileUrl = `https://api.telegram.org/file/bot${TOKEN}/${file.file_path}`;
    const res = await fetch(fileUrl);
    const code = await res.text();

    const report = analyze(code);
    const h = report.health;

    const emoji = h.level === 'red' ? '🔴' : h.level === 'yellow' ? '🟡' : '🟢';

    await ctx.reply(
      `${emoji} *${fileName} 健康报告*\n\n` +
      `评分: *${h.score}/100*\n` +
      `行数: ${report.lines.total}（代码 ${report.lines.code} · 注释 ${report.lines.comment}）\n` +
      `圈复杂度: ${report.complexity.total}（${report.complexity.count} 个函数 · 平均 ${report.complexity.average}）\n` +
      `TODO: ${report.todoCount} 个\n\n` +
      `扣分: 行数 -${h.linePenalty} · 复杂度 -${h.complexityPenalty} · TODO -${h.todoPenalty}`,
      { parse_mode: 'Markdown' }
    );
  } catch (e) {
    await ctx.reply('❌ 分析失败: ' + e.message);
  }
});

// ─── 处理粘贴的代码 ────────────────────────────────

bot.on(':text', async (ctx, next) => {
  // 只处理非命令文本
  if (ctx.message.text.startsWith('/')) return next();

  const text = ctx.message.text;
  // 检测是否是代码（包含关键词或括号）
  const codeIndicators = [
    'function', 'const ', 'let ', 'var ', 'class ', 'import ',
    'export ', 'return', 'if (', 'for (', 'while (',
  ];
  const isCode = codeIndicators.some(kw => text.includes(kw));

  if (isCode && text.length > 20) {
    try {
      const report = analyze(text);
      const h = report.health;
      const emoji = h.level === 'red' ? '🔴' : h.level === 'yellow' ? '🟡' : '🟢';

      await ctx.reply(
        `${emoji} *代码分析*\n\n` +
        `评分: *${h.score}/100*\n` +
        `行数: ${report.lines.total} · 函数: ${report.complexity.count}\n` +
        `复杂度: 总计 ${report.complexity.total} · 平均 ${report.complexity.average}\n` +
        `TODO: ${report.todoCount} 个`,
        { parse_mode: 'Markdown' }
      );
      return;
    } catch {}
  }

  return next();
});

// ─── 密钥生成 ──────────────────────────────────────

function generateKey(product) {
  const now = Date.now();
  const ts = now.toString(36);
  const checksum = ((now * 7 + 13) % 99991).toString(16).padStart(5, '0');
  const pcMap = {
    pulse:'pu', lens:'le', flow:'fl', snap:'sn', doc:'dc', all:'al',
  };
  const pc = pcMap[product] || 'xx';
  const random = Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');
  return `${ts}-${pc}-${random}-${checksum}`;
}

// ─── 启动 ──────────────────────────────────────────

bot.start({
  onStart(botInfo) {
    console.log(`✅ Zero Bot 已启动: @${botInfo.username}`);
    console.log('   可用命令: /start /health /crypto /pro /pay_pulse ...');
  },
});

// 优雅退出
process.once('SIGINT', () => bot.stop());
process.once('SIGTERM', () => bot.stop());
