const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const crypto = require("node:crypto");
const { Solar } = require("lunar-javascript");

loadEnvFile();

const {
  buildLifeReadingFallback
} = require("../utils/fortune");
const {
  buildBaziChart,
  buildComparison
} = require("./bazi-engine");
const {
  baziAgentSchema,
  usefulGodSchema,
  sourceCatalog,
  methodologyChecklist,
  platformComparisonNotes,
  buildBaziAgentPrompt,
  buildUsefulGodPrompt,
  buildBaziAgentFallback,
  buildUsefulGodFallback
} = require("./agent");
const {
  pingDatabase,
  nowIso,
  getUserByToken,
  upsertUserByOpenid,
  updateUserProfile,
  saveReading,
  listReadings,
  saveSubscription,
  listSubscriptions,
  createOrder,
  markOrderPaid,
  getOrderByNo
} = require("./db");

const PORT = Number(process.env.PORT || 8787);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5";
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "openai/gpt-5";
const OPENROUTER_SITE_URL = process.env.OPENROUTER_SITE_URL || "https://github.com/fongfong1997/jing-app";
const OPENROUTER_APP_NAME = process.env.OPENROUTER_APP_NAME || "镜";
const WX_APPID = process.env.WX_APPID || "";
const WX_APP_SECRET = process.env.WX_APP_SECRET || "";
const WX_SUBSCRIBE_TEMPLATE_DAILY = process.env.WX_SUBSCRIBE_TEMPLATE_DAILY || "TEMPLATE_ID_DAILY_FORTUNE";
const WX_SUBSCRIBE_TEMPLATE_PREMIUM = process.env.WX_SUBSCRIBE_TEMPLATE_PREMIUM || "TEMPLATE_ID_PREMIUM_UNLOCK";
const WX_PAY_MCHID = process.env.WX_PAY_MCHID || "";
const WX_PAY_CERT_SERIAL = process.env.WX_PAY_CERT_SERIAL || "";
const WX_PAY_PRIVATE_KEY_PATH = process.env.WX_PAY_PRIVATE_KEY_PATH || "";
const WX_PAY_NOTIFY_URL = process.env.WX_PAY_NOTIFY_URL || "";

const plans = {
  premium_year: {
    id: "premium_year",
    title: "镜湖通行年卡",
    amount: 19900
  }
};

function getAiProvider() {
  if (OPENAI_API_KEY) {
    return {
      kind: "openai",
      key: OPENAI_API_KEY,
      model: OPENAI_MODEL,
      hasKey: true
    };
  }

  if (OPENROUTER_API_KEY) {
    return {
      kind: "openrouter",
      key: OPENROUTER_API_KEY,
      model: OPENROUTER_MODEL,
      hasKey: true
    };
  }

  return {
    kind: "fallback",
    key: "",
    model: "local-fallback",
    hasKey: false
  };
}

const AI_PROVIDER = getAiProvider();

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    headline: { type: "string" },
    overview: { type: "string" },
    dayEnergy: { type: "string" },
    lifeTheme: { type: "string" },
    dimensions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          label: { type: "string" },
          score: { type: "number" },
          text: { type: "string" }
        },
        required: ["label", "score", "text"]
      }
    },
    stages: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          period: { type: "string" },
          title: { type: "string" },
          advice: { type: "string" }
        },
        required: ["period", "title", "advice"]
      }
    },
    lucky: {
      type: "object",
      additionalProperties: false,
      properties: {
        color: { type: "string" },
        number: { type: "string" },
        direction: { type: "string" },
        timing: { type: "string" }
      },
      required: ["color", "number", "direction", "timing"]
    },
    calendarHints: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          dateLabel: { type: "string" },
          level: { type: "string" },
          note: { type: "string" }
        },
        required: ["dateLabel", "level", "note"]
      }
    },
    actions: {
      type: "array",
      items: { type: "string" }
    },
    disclaimer: { type: "string" }
  },
  required: [
    "headline",
    "overview",
    "dayEnergy",
    "lifeTheme",
    "dimensions",
    "stages",
    "lucky",
    "calendarHints",
    "actions",
    "disclaimer"
  ]
};

const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || "127.0.0.1"}`);
  const pathname = url.pathname;

  try {
    if (req.method === "GET" && pathname === "/api/health") {
      const dbConnected = await pingDatabase().catch(() => false);
      sendJson(res, 200, {
        ok: true,
        provider: AI_PROVIDER.kind,
        model: AI_PROVIDER.model,
        hasKey: AI_PROVIDER.hasKey,
        dbConnected
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/config") {
      sendJson(res, 200, {
        ok: true,
        config: {
          subscribeTemplates: {
            daily: WX_SUBSCRIBE_TEMPLATE_DAILY,
            premium: WX_SUBSCRIBE_TEMPLATE_PREMIUM
          },
          payEnabled: Boolean(WX_PAY_MCHID && WX_PAY_CERT_SERIAL && WX_PAY_PRIVATE_KEY_PATH && WX_PAY_NOTIFY_URL && WX_APPID),
          aiEnabled: AI_PROVIDER.hasKey,
          aiProvider: AI_PROVIDER.kind,
          aiModel: AI_PROVIDER.model
        }
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/auth/login") {
      const body = await readJson(req);
      const code = String(body.code || "").trim();
      const wechatSession = await loginWeChat(code);
      const user = await upsertUserByOpenid({
        openid: wechatSession.openid,
        sessionKey: wechatSession.session_key,
        nickname: "镜湖旅人"
      });
      sendJson(res, 200, {
        ok: true,
        token: user.session_token,
        user: mapUser(user)
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/auth/dev-login") {
      const body = await readJson(req);
      const deviceId = String(body.deviceId || "").trim() || `ios_${crypto.randomUUID()}`;
      const nickname = String(body.nickname || "镜湖旅人").trim() || "镜湖旅人";
      const city = String(body.city || "").trim();
      const user = await upsertUserByOpenid({
        openid: `ios_${deviceId}`,
        sessionKey: "",
        nickname
      });
      if (city || nickname !== user.nickname) {
        await updateUserProfile(user.id, {
          nickname,
          city
        });
      }
      const fresh = await getUserByToken(user.session_token);
      sendJson(res, 200, {
        ok: true,
        token: fresh.session_token,
        user: mapUser(fresh)
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/user/me") {
      const user = await requireUser(req);
      sendJson(res, 200, {
        ok: true,
        user: mapUser(user),
        subscriptions: await listSubscriptions(user.id)
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/user/profile") {
      const user = await requireUser(req);
      const body = await readJson(req);
      await updateUserProfile(user.id, body);
      const fresh = await getUserByToken(user.session_token);
      sendJson(res, 200, {
        ok: true,
        user: mapUser(fresh)
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/almanac") {
      const date = normalizeDate(url.searchParams.get("date"));
      sendJson(res, 200, {
        ok: true,
        data: buildAlmanac(date)
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/bazi/chart") {
      const body = await readJson(req);
      const chart = await buildBaziChart(body);
      sendJson(res, 200, {
        ok: true,
        data: mapFrontendBaziChart(chart)
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/bazi/compare") {
      const body = await readJson(req);
      const comparison = await buildComparison(body, body.variants);
      sendJson(res, 200, {
        ok: true,
        data: comparison
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/fortune/reading") {
      const body = await readJson(req);
      const profile = normalizeProfile(body);
      const user = await findUserFromRequest(req);
      const reading = AI_PROVIDER.hasKey ? await createLifeReading(profile) : buildLifeReadingFallback(profile);
      if (user) {
        await saveReading(user.id, profile, reading);
      }
      sendJson(res, 200, {
        ok: true,
        data: reading,
        meta: {
          source: AI_PROVIDER.hasKey ? AI_PROVIDER.kind : "fallback",
          model: AI_PROVIDER.hasKey ? AI_PROVIDER.model : "local-fallback"
        }
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/agent/meta") {
      sendJson(res, 200, {
        ok: true,
        data: {
          sources: sourceCatalog,
          methodologyChecklist,
          platformComparisonNotes
        }
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/agent/bazi-reading") {
      const body = await readJson(req);
      const profile = normalizeProfile(body);
      const user = await findUserFromRequest(req);
      const chart = await buildBaziChart(body);
      const reading = AI_PROVIDER.hasKey ? await createBaziAgentReading(profile, chart) : buildBaziAgentFallback(profile, chart);
      if (user) {
        await saveReading(user.id, {
          ...profile,
          focus: `agent:${profile.focus || "overall"}`
        }, reading);
      }
      sendJson(res, 200, {
        ok: true,
        data: reading,
        meta: {
          source: AI_PROVIDER.hasKey ? AI_PROVIDER.kind : "fallback",
          model: AI_PROVIDER.hasKey ? AI_PROVIDER.model : "local-fallback",
          chart: mapFrontendBaziChart(chart),
          sources: sourceCatalog,
          methodologyChecklist,
          platformComparisonNotes
        }
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/agent/useful-gods") {
      await requireUser(req);
      const body = await readJson(req);
      const profile = normalizeProfile(body);
      const chart = await buildBaziChart(body);
      const analysis = AI_PROVIDER.hasKey ? await createUsefulGodReading(profile, chart) : buildUsefulGodFallback(profile, chart);
      sendJson(res, 200, {
        ok: true,
        data: analysis
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/records") {
      const user = await requireUser(req);
      sendJson(res, 200, {
        ok: true,
        records: await listReadings(user.id, 20)
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/subscription") {
      const user = await requireUser(req);
      const body = await readJson(req);
      await saveSubscription(user.id, {
        templateId: String(body.templateId || ""),
        result: body.result || {},
        remindTime: String(body.remindTime || "08:30")
      });
      sendJson(res, 200, {
        ok: true
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/pay/create-order") {
      const user = await requireUser(req);
      const body = await readJson(req);
      const plan = plans[String(body.planId || "premium_year")] || plans.premium_year;
      const orderNo = `ML${Date.now()}${Math.floor(Math.random() * 1000)}`;

      if (!isWechatPayConfigured()) {
        await createOrder(user.id, {
          orderNo,
          planId: plan.id,
          amount: plan.amount,
          status: "pending",
          provider: "demo",
          raw: {
            mode: "demo"
          }
        });
        sendJson(res, 200, {
          ok: true,
          demoMode: true,
          orderNo,
          plan
        });
        return;
      }

      const params = await createWechatPayOrder({
        user,
        plan,
        orderNo,
        description: `${plan.title} · AI 高级解读`
      });

      await createOrder(user.id, {
        orderNo,
        planId: plan.id,
        amount: plan.amount,
        status: "pending",
        provider: "wechatpay",
        providerOrderId: params.prepayId,
        raw: params
      });

      sendJson(res, 200, {
        ok: true,
        demoMode: false,
        orderNo,
        plan,
        payment: params.requestPayment
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/pay/mock-complete") {
      const user = await requireUser(req);
      const body = await readJson(req);
      const orderNo = String(body.orderNo || "");
      const order = await getOrderByNo(orderNo);

      if (!order || order.user_id !== user.id) {
        sendJson(res, 404, {
          ok: false,
          error: "订单不存在"
        });
        return;
      }

      const paid = await markOrderPaid(orderNo, "demo_paid", { demo: true });
      sendJson(res, 200, {
        ok: true,
        order: paid,
        user: mapUser(await getUserByToken(user.session_token))
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/pay/confirm") {
      const user = await requireUser(req);
      const body = await readJson(req);
      const orderNo = String(body.orderNo || "");
      const order = await getOrderByNo(orderNo);

      if (!order || order.user_id !== user.id) {
        sendJson(res, 404, {
          ok: false,
          error: "订单不存在"
        });
        return;
      }

      if (order.status === "paid") {
        sendJson(res, 200, {
          ok: true,
          order,
          user: mapUser(await getUserByToken(user.session_token))
        });
        return;
      }

      if (order.provider === "demo") {
        const paidOrder = await markOrderPaid(orderNo, "demo_paid", { demo: true });
        sendJson(res, 200, {
          ok: true,
          order: paidOrder,
          user: mapUser(await getUserByToken(user.session_token))
        });
        return;
      }

      const queryResult = await queryWechatPayOrder(orderNo);
      if (queryResult.trade_state !== "SUCCESS") {
        sendJson(res, 400, {
          ok: false,
          error: `订单未支付成功: ${queryResult.trade_state || "UNKNOWN"}`
        });
        return;
      }

      const paidOrder = await markOrderPaid(orderNo, queryResult.transaction_id || "", queryResult);
      sendJson(res, 200, {
        ok: true,
        order: paidOrder,
        user: mapUser(await getUserByToken(user.session_token))
      });
      return;
    }

    sendJson(res, 404, {
      ok: false,
      error: "Not Found"
    });
  } catch (error) {
    sendJson(res, 500, {
      ok: false,
      error: error.message || "Server Error"
    });
  }
});

server.listen(PORT, () => {
  console.log(`fortune-ai-server listening on http://127.0.0.1:${PORT}`);
});

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(payload));
}

function mapFrontendBaziChart(chart) {
  return {
    input: {
      birthdate: chart.input.birthdate,
      birthtime: chart.input.birthtime,
      city: chart.input.city,
      timePrecision: chart.input.timePrecision
    },
    analysis: {
      basis: "true_solar",
      location: {
        displayName: chart.geo.displayName,
        latitude: chart.geo.latitude,
        longitude: chart.geo.longitude,
        timezone: chart.geo.timezone,
        utcOffsetMinutes: chart.geo.standardOffsetMinutes,
        daylightSavingMinutes: chart.geo.daylightSavingMinutes,
        isInDST: chart.geo.isInDST
      },
      trueSolarTime: chart.clocks.trueSolar,
      corrections: {
        longitudeCorrectionMinutes: chart.corrections.longitudeCorrectionMinutes,
        equationOfTimeMinutes: chart.corrections.equationOfTimeMinutes
      },
      rules: {
        ziHourMode: chart.config.ziHourMode,
        yearBoundaryMode: chart.config.yearBoundaryMode,
        monthBoundaryMode: chart.config.monthBoundaryMode,
        yunCalculationMode: chart.config.yunCalculationMode,
        gender: chart.config.gender
      }
    },
    pillars: chart.pillars,
    lunar: chart.lunar,
    boundary: {
      currentJie: chart.boundary.currentJieQi || "",
      nextJie: chart.boundary.nextJie
    },
    yun: chart.yun,
    notes: chart.notes
  };
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(new Error("请求体不是合法 JSON"));
      }
    });
    req.on("error", reject);
  });
}

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const index = trimmed.indexOf("=");
    if (index === -1) return;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (key && !process.env[key]) process.env[key] = value;
  });
}

function normalizeDate(value) {
  const text = String(value || "").trim();
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }
  return text;
}

function normalizeProfile(payload) {
  return {
    name: String(payload.name || "").trim(),
    birthdate: String(payload.birthdate || "").trim(),
    birthtime: String(payload.birthtime || "").trim(),
    gender: String(payload.gender || "未设").trim(),
    city: String(payload.city || "").trim(),
    focus: String(payload.focus || "overall").trim(),
    question: String(payload.question || "").trim(),
    selectedDate: String(payload.selectedDate || "").trim()
  };
}

function parseAuthToken(req) {
  const value = req.headers.authorization || "";
  if (!value.startsWith("Bearer ")) return "";
  return value.slice(7).trim();
}

async function findUserFromRequest(req) {
  const token = parseAuthToken(req);
  if (!token) return null;
  return (await getUserByToken(token)) || null;
}

async function requireUser(req) {
  const user = await findUserFromRequest(req);
  if (!user) {
    throw new Error("未登录或登录已失效");
  }
  return user;
}

function mapUser(user) {
  return {
    id: user.id,
    nickname: user.nickname,
    city: user.city,
    premium: Boolean(user.premium_until && new Date(user.premium_until).getTime() > Date.now()),
    premiumUntil: user.premium_until || "",
    openidMasked: `${user.openid.slice(0, 4)}***${user.openid.slice(-4)}`
  };
}

async function loginWeChat(code) {
  if (!WX_APPID || !WX_APP_SECRET || !code) {
    return {
      openid: `demo_${crypto.createHash("md5").update(code || String(Date.now())).digest("hex")}`,
      session_key: ""
    };
  }

  const response = await fetch(`https://api.weixin.qq.com/sns/jscode2session?appid=${encodeURIComponent(WX_APPID)}&secret=${encodeURIComponent(WX_APP_SECRET)}&js_code=${encodeURIComponent(code)}&grant_type=authorization_code`);
  const data = await response.json();

  if (!response.ok || data.errcode || !data.openid) {
    throw new Error(`微信登录失败: ${data.errmsg || response.status}`);
  }

  return {
    openid: data.openid,
    session_key: data.session_key || ""
  };
}

function buildAlmanac(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  const solar = Solar.fromYmd(year, month, day);
  const lunar = solar.getLunar();

  return {
    date: dateText,
    solar: `${year}年${month}月${day}日`,
    lunarLabel: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    ganzhi: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInGanZhi()}月 ${lunar.getDayInGanZhi()}日`,
    zodiac: lunar.getYearShengXiao(),
    yi: lunar.getDayYi().slice(0, 6),
    ji: lunar.getDayJi().slice(0, 6),
    chong: lunar.getChongDesc(),
    sha: lunar.getSha(),
    xiu: `${lunar.getXiu()}宿 · ${lunar.getXiuLuck()}`,
    deities: {
      jiShen: lunar.getDayJiShen().slice(0, 4),
      xiongSha: lunar.getDayXiongSha().slice(0, 4)
    },
    gods: {
      xi: lunar.getPositionXiDesc(),
      fu: lunar.getPositionFuDesc(),
      cai: lunar.getPositionCaiDesc()
    },
    pengZu: `${lunar.getPengZuGan()} ${lunar.getPengZuZhi()}`,
    dayType: `${lunar.getDayTianShen()} · ${lunar.getDayTianShenType()}`,
    festivals: solar.getFestivals().concat(lunar.getFestivals())
  };
}

async function createLifeReading(profile) {
  const prompt = [
    "你是一个中文产品中的 AI 命理内容生成器。",
    "输出娱乐化、含东方隐喻风格、但不过度宣称确定性的运势解读。",
    "不要使用医疗、法律、投资确定性建议。",
    "结果必须适合直接展示在移动端卡片中。",
    `姓名：${profile.name || "未提供"}`,
    `出生日期：${profile.birthdate || "未提供"}`,
    `出生时辰：${profile.birthtime || "未提供"}`,
    `性别：${profile.gender || "未提供"}`,
    `当前城市：${profile.city || "未提供"}`,
    `重点方向：${profile.focus || "overall"}`,
    `用户问题：${profile.question || "未提供"}`,
    `关联日历日期：${profile.selectedDate || "未指定"}`
  ].join("\n");

  if (AI_PROVIDER.kind === "openrouter") {
    return createOpenRouterStructuredJson({
      schemaName: "life_fortune_reading",
      schema: schema,
      systemText: "你输出的是算命产品中的娱乐化灵感解读，需要含有东方神秘感、移动端可读性，以及适度的现实建议。",
      userText: prompt
    });
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: "你输出的是算命产品中的娱乐化灵感解读，需要含有东方神秘感、移动端可读性，以及适度的现实建议。"
            }
          ]
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: prompt
            }
          ]
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "life_fortune_reading",
          strict: true,
          schema
        }
      }
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI 请求失败: ${response.status}`);
  }

  const data = await response.json();
  const outputText = extractOutputText(data);
  if (!outputText) throw new Error("OpenAI 未返回可解析内容");
  return JSON.parse(outputText);
}

async function createBaziAgentReading(profile, chart) {
  if (AI_PROVIDER.kind === "openrouter") {
    return createOpenRouterStructuredJson({
      schemaName: "bazi_agent_reading",
      schema: baziAgentSchema,
      systemText: [
        "你是中文八字排盘与命理分析 Agent。",
        "你必须优先判断排盘精度条件是否足够，再给出命理解读。",
        "你要参考的方法框架包括：穷通宝鉴、滴天髓、三命通会、八字提要、渊海子平、天元巫咸神峰通考。",
        "如果当前上下文没有这些书的原文片段，只能说“参考这些框架”，不能伪造具体引文。",
        "当用户提到问真排盘与测测时，要把焦点放在可验证的设置差异：真太阳时、早晚子时、节气换月、出生地经度、时区/夏令时、交运规则。",
        "不要绝对化宣称某家一定更准，除非已经明确比较双方在相同设置下的排盘结果。"
      ].join("\n"),
      userText: buildBaziAgentPrompt(profile, chart)
    });
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: [
                "你是中文八字排盘与命理分析 Agent。",
                "你必须优先判断排盘精度条件是否足够，再给出命理解读。",
                "你要参考的方法框架包括：穷通宝鉴、滴天髓、三命通会、八字提要、渊海子平、天元巫咸神峰通考。",
                "如果当前上下文没有这些书的原文片段，只能说“参考这些框架”，不能伪造具体引文。",
                "当用户提到问真排盘与测测时，要把焦点放在可验证的设置差异：真太阳时、早晚子时、节气换月、出生地经度、时区/夏令时、交运规则。",
                "不要绝对化宣称某家一定更准，除非已经明确比较双方在相同设置下的排盘结果。"
              ].join("\n")
            }
          ]
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildBaziAgentPrompt(profile, chart)
            }
          ]
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "bazi_agent_reading",
          strict: true,
          schema: baziAgentSchema
        }
      }
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI 请求失败: ${response.status}`);
  }

  const data = await response.json();
  const outputText = extractOutputText(data);
  if (!outputText) throw new Error("OpenAI 未返回可解析内容");
  return JSON.parse(outputText);
}

async function createUsefulGodReading(profile, chart) {
  if (AI_PROVIDER.kind === "openrouter") {
    return createOpenRouterStructuredJson({
      schemaName: "useful_god_profile",
      schema: usefulGodSchema,
      systemText: [
        "你是中文八字命理 Agent。",
        "这次只输出喜用神、忌神和建议。",
        "必须按渊海子平框架优先判断月令、日主旺衰、扶抑与体用。",
        "遇到夏土燥局、冬水寒局这类情况，要先看调候，再看单纯扶抑，不要只按五行数量机械计数。",
        "如果没有原文片段，只能说按渊海子平框架分析，不能伪造引文。",
        "建议只给心理与行为层面的提醒，不要写颜色、水晶、饰品、摆件、方位吉祥物之类内容。"
      ].join("\n"),
      userText: buildUsefulGodPrompt(profile, chart)
    });
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: [
                "你是中文八字命理 Agent。",
                "这次只输出喜用神、忌神和建议。",
                "必须按渊海子平框架优先判断月令、日主旺衰、扶抑与体用。",
                "遇到夏土燥局、冬水寒局这类情况，要先看调候，再看单纯扶抑，不要只按五行数量机械计数。",
                "如果没有原文片段，只能说按渊海子平框架分析，不能伪造引文。",
                "建议只给心理与行为层面的提醒，不要写颜色、水晶、饰品、摆件、方位吉祥物之类内容。"
              ].join("\n")
            }
          ]
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildUsefulGodPrompt(profile, chart)
            }
          ]
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "useful_god_profile",
          strict: true,
          schema: usefulGodSchema
        }
      }
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI 请求失败: ${response.status}`);
  }

  const data = await response.json();
  const outputText = extractOutputText(data);
  if (!outputText) throw new Error("OpenAI 未返回可解析内容");
  return JSON.parse(outputText);
}

function extractOutputText(payload) {
  if (payload.output_text) return payload.output_text;
  if (!Array.isArray(payload.output)) return "";
  const texts = [];
  payload.output.forEach((item) => {
    if (!Array.isArray(item.content)) return;
    item.content.forEach((contentItem) => {
      if (typeof contentItem.text === "string") {
        texts.push(contentItem.text);
      }
    });
  });
  return texts.join("").trim();
}

async function createOpenRouterStructuredJson({ schemaName, schema, systemText, userText }) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "HTTP-Referer": OPENROUTER_SITE_URL,
      "X-Title": OPENROUTER_APP_NAME
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: [
        {
          role: "system",
          content: `${systemText}\n\n你必须只返回一个 JSON 对象，不要输出 Markdown、解释或代码块。`
        },
        {
          role: "user",
          content: `${userText}\n\n请严格按以下 JSON Schema 返回一个对象：${JSON.stringify(schema)}`
        }
      ],
      response_format: {
        type: "json_object"
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter 请求失败: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "";
  const outputText = extractJsonObject(content);
  if (!outputText) throw new Error(`${schemaName} 未返回可解析 JSON`);
  return JSON.parse(outputText);
}

function extractJsonObject(text) {
  if (!text || typeof text !== "string") return "";
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return "";
  return text.slice(start, end + 1).trim();
}

function isWechatPayConfigured() {
  return Boolean(WX_PAY_MCHID && WX_PAY_CERT_SERIAL && WX_PAY_PRIVATE_KEY_PATH && WX_PAY_NOTIFY_URL && WX_APPID);
}

async function createWechatPayOrder({ user, plan, orderNo, description }) {
  const privateKey = fs.readFileSync(WX_PAY_PRIVATE_KEY_PATH, "utf8");
  const nonceStr = randomString(32);
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const body = {
    appid: WX_APPID,
    mchid: WX_PAY_MCHID,
    description,
    out_trade_no: orderNo,
    notify_url: WX_PAY_NOTIFY_URL,
    amount: {
      total: plan.amount,
      currency: "CNY"
    },
    payer: {
      openid: user.openid
    }
  };

  const bodyText = JSON.stringify(body);
  const canonical = `POST\n/v3/pay/transactions/jsapi\n${timestamp}\n${nonceStr}\n${bodyText}\n`;
  const signature = signWithPrivateKey(privateKey, canonical);
  const authorization = `WECHATPAY2-SHA256-RSA2048 mchid="${WX_PAY_MCHID}",nonce_str="${nonceStr}",signature="${signature}",timestamp="${timestamp}",serial_no="${WX_PAY_CERT_SERIAL}"`;

  const response = await fetch("https://api.mch.weixin.qq.com/v3/pay/transactions/jsapi", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authorization,
      Accept: "application/json",
      "User-Agent": "mirror-lake-fortune/1.0"
    },
    body: bodyText
  });

  const result = await response.json();
  if (!response.ok || !result.prepay_id) {
    throw new Error(`微信支付下单失败: ${result.message || response.status}`);
  }

  const clientNonceStr = randomString(32);
  const clientTimeStamp = Math.floor(Date.now() / 1000).toString();
  const pkg = `prepay_id=${result.prepay_id}`;
  const message = `${WX_APPID}\n${clientTimeStamp}\n${clientNonceStr}\n${pkg}\n`;
  const paySign = signWithPrivateKey(privateKey, message);

  return {
    prepayId: result.prepay_id,
    requestPayment: {
      timeStamp: clientTimeStamp,
      nonceStr: clientNonceStr,
      package: pkg,
      signType: "RSA",
      paySign
    }
  };
}

async function queryWechatPayOrder(orderNo) {
  const privateKey = fs.readFileSync(WX_PAY_PRIVATE_KEY_PATH, "utf8");
  const nonceStr = randomString(32);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const requestPath = `/v3/pay/transactions/out-trade-no/${encodeURIComponent(orderNo)}?mchid=${encodeURIComponent(WX_PAY_MCHID)}`;
  const canonical = `GET\n${requestPath}\n${timestamp}\n${nonceStr}\n\n`;
  const signature = signWithPrivateKey(privateKey, canonical);
  const authorization = `WECHATPAY2-SHA256-RSA2048 mchid="${WX_PAY_MCHID}",nonce_str="${nonceStr}",signature="${signature}",timestamp="${timestamp}",serial_no="${WX_PAY_CERT_SERIAL}"`;

  const response = await fetch(`https://api.mch.weixin.qq.com${requestPath}`, {
    method: "GET",
    headers: {
      Authorization: authorization,
      Accept: "application/json",
      "User-Agent": "mirror-lake-fortune/1.0"
    }
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(`微信支付查单失败: ${result.message || response.status}`);
  }
  return result;
}

function signWithPrivateKey(privateKey, text) {
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(text);
  signer.end();
  return signer.sign(privateKey, "base64");
}

function randomString(length) {
  return crypto.randomBytes(Math.ceil(length / 2)).toString("hex").slice(0, length);
}
