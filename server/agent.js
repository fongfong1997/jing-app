const { hashValue, buildSevenDayTrend } = require("../utils/fortune");

const baziAgentSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    headline: { type: "string" },
    overview: { type: "string" },
    chartFocus: { type: "string" },
    methodNotes: {
      type: "array",
      items: { type: "string" }
    },
    sourceNotes: {
      type: "array",
      items: { type: "string" }
    },
    platformComparison: {
      type: "array",
      items: { type: "string" }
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
    usefulGodProfile: {
      type: "object",
      additionalProperties: false,
      properties: {
        basis: { type: "string" },
        sourceTitle: { type: "string" },
        summary: { type: "string" },
        favorable: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              role: { type: "string" },
              reason: { type: "string" }
            },
            required: ["name", "role", "reason"]
          }
        },
        unfavorable: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              role: { type: "string" },
              reason: { type: "string" }
            },
            required: ["name", "role", "reason"]
          }
        },
        advice: {
          type: "array",
          items: { type: "string" }
        },
        caution: {
          type: "array",
          items: { type: "string" }
        }
      },
      required: ["basis", "sourceTitle", "summary", "favorable", "unfavorable", "advice", "caution"]
    },
    disclaimer: { type: "string" }
  },
  required: [
    "headline",
    "overview",
    "chartFocus",
    "methodNotes",
    "sourceNotes",
    "platformComparison",
    "calendarHints",
    "actions",
    "usefulGodProfile",
    "disclaimer"
  ]
};

const usefulGodSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    basis: { type: "string" },
    sourceTitle: { type: "string" },
    summary: { type: "string" },
    favorable: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          role: { type: "string" },
          reason: { type: "string" }
        },
        required: ["name", "role", "reason"]
      }
    },
    unfavorable: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          role: { type: "string" },
          reason: { type: "string" }
        },
        required: ["name", "role", "reason"]
      }
    },
    advice: {
      type: "array",
      items: { type: "string" }
    },
    caution: {
      type: "array",
      items: { type: "string" }
    }
  },
  required: ["basis", "sourceTitle", "summary", "favorable", "unfavorable", "advice", "caution"]
};

const sourceCatalog = [
  {
    id: "qiong_tong_bao_jian",
    title: "穷通宝鉴",
    status: "planned",
    role: "调候与月令优先",
    note: "用来约束季节寒暖燥湿的判断优先级。"
  },
  {
    id: "di_tian_sui",
    title: "滴天髓",
    status: "planned",
    role: "气势、体用、通关",
    note: "用于校正只看旺衰不看气势的偏差。"
  },
  {
    id: "san_ming_tong_hui",
    title: "三命通会",
    status: "planned",
    role: "格局、月令、时柱断法",
    note: "用于交叉验证月令、时柱和杂气格的判断。"
  },
  {
    id: "ba_zi_ti_yao",
    title: "八字提要",
    status: "planned",
    role: "提纲式定盘规则",
    note: "用于补齐简明规则和常见断法。"
  },
  {
    id: "yuan_hai_zi_ping",
    title: "渊海子平",
    status: "planned",
    role: "子平框架底座",
    note: "用作十神、格局、刑冲合害的基础参考。"
  },
  {
    id: "shen_feng_tong_kao",
    title: "天元巫咸神峰通考",
    status: "planned",
    role: "应期与细部取象",
    note: "用于补充细部取象和实战交叉验证。"
  }
];

const methodologyChecklist = [
  "排盘层先于解盘层：先确保年柱、月柱、日柱、时柱计算规则可追溯，再谈命理解释。",
  "默认按节气换月，不以农历月份直接替代月令。",
  "如果出生地和分钟级时间可得，应先把录入时间换算为真太阳时，再进入命理分析。",
  "子时要区分早子时/晚子时规则，并在结果里明确所用规则。",
  "跨时区、夏令时、海外出生地都应作为单独精度变量处理。",
  "命理解读要区分调候、旺衰、格局、体用、十神，不把单一结论绝对化。"
];

const platformComparisonNotes = [
  "公开页面能确认：测测专业版明确写了“支持自动按真太阳时起盘”。",
  "公开页面能确认：从真/问真系专业排盘工具明确写了“真太阳时、早晚子时、各种人元司令定法、离线天文历算法”等更细的排盘控制项。",
  "因此用户体感上“问真更准”，更可能来自排盘规则的可配置与透明度更高，而不是一句笼统的“某家算法更神”。",
  "如果没有明确比较双方在真太阳时、子时切分、节气边界、交运规则、出生地经度修正这些设置，不能直接断言哪家绝对更准确。"
];

function buildBaziAgentPrompt(profile, chart) {
  const chartSummary = chart ? [
    `排盘配置：真太阳时 / 子时=${chart.config.ziHourMode} / 年界=${chart.config.yearBoundaryMode} / 月界=${chart.config.monthBoundaryMode} / 起运=${chart.config.yunCalculationMode}`,
    `录入时间：${chart.input.birthdate} ${chart.input.birthtime}`,
    `用于分析的真太阳时：${chart.clocks.selected}`,
    `四柱：${chart.lunar.baZi}`,
    `节气边界：当前节气=${chart.boundary.currentJieQi || "无"}；上一节=${chart.boundary.prevJie ? chart.boundary.prevJie.name + "@" + chart.boundary.prevJie.at : "无"}；下一节=${chart.boundary.nextJie ? chart.boundary.nextJie.name + "@" + chart.boundary.nextJie.at : "无"}`,
    `起运：${chart.yun.forward ? "顺行" : "逆行"}，起运时间=${chart.yun.start.solar}`,
    `精度备注：${chart.notes.join("；")}`
  ].join("\n") : "当前未提供结构化排盘结果。";

  return [
    "你是一个八字排盘与命理分析 Agent。",
    "你的首要任务不是制造神秘感，而是先区分“排盘精度问题”和“解盘判断问题”。",
    "你的方法论要参考：穷通宝鉴、滴天髓、三命通会、八字提要、渊海子平、天元巫咸神峰通考。",
    "结果里必须包含一段“喜用神 / 忌神”结构化结论，并说明这部分是按渊海子平框架优先判断月令、旺衰、十神后得出的。",
    "给喜用神建议时，只给心理与行为层面的建议，不要给颜色、水晶、饰品、摆件、吉祥物之类的内容。",
    "但如果当前上下文没有提供这些书的原文片段，你只能把它们当作方法论框架，不能伪造直接引文。",
    "当你谈到问真排盘与测测的差异时，只能基于可验证的公开功能描述做判断。",
    "重点解释：真太阳时、早晚子时、节气换月、出生地经度、时区/夏令时、人元司令或交运规则这些因素为什么会影响排盘。",
    "输出必须适合移动端阅读，语气清晰、克制、专业，不要夸张断言。",
    `姓名：${profile.name || "未提供"}`,
    `出生日期：${profile.birthdate || "未提供"}`,
    `出生时辰：${profile.birthtime || "未提供"}`,
    `性别：${profile.gender || "未提供"}`,
    `出生城市：${profile.city || "未提供"}`,
    `关注方向：${profile.focus || "overall"}`,
    `用户问题：${profile.question || "未提供"}`,
    `关联日期：${profile.selectedDate || "未提供"}`,
    chartSummary
  ].join("\n");
}

function buildUsefulGodPrompt(profile, chart) {
  const chartSummary = chart ? [
    `排盘配置：真太阳时 / 子时=${chart.config.ziHourMode} / 年界=${chart.config.yearBoundaryMode} / 月界=${chart.config.monthBoundaryMode}`,
    `录入时间：${chart.input.birthdate} ${chart.input.birthtime}`,
    `用于分析的真太阳时：${chart.clocks.selected}`,
    `四柱：${chart.lunar.baZi}`,
    `月令：${chart.pillars.month.value}`,
    `日主：${chart.pillars.day.gan}`,
    `节气：当前=${chart.boundary.currentJieQi || "无"}；下一节=${chart.boundary.nextJie ? chart.boundary.nextJie.name + "@" + chart.boundary.nextJie.at : "无"}`
  ].join("\n") : "当前未提供结构化排盘结果。";

  return [
    "你是中文八字命理 Agent。",
    "这次只输出喜用神、忌神和建议。",
    "请按《渊海子平》框架优先判断：月令 -> 日主旺衰 -> 十神扶抑 -> 再定喜用神与忌神。",
    "遇到夏土燥局、冬水寒局这类情况，要先看调候，再看单纯扶抑，不要只按五行数量机械计数。",
    "如果没有原文片段，就说“按渊海子平框架分析”，不要伪造直接引文。",
    "建议只能给心理与行为层面的提醒，不要写颜色、水晶、饰品、方位摆件等内容。",
    `姓名：${profile.name || "未提供"}`,
    `出生日期：${profile.birthdate || "未提供"}`,
    `出生时辰：${profile.birthtime || "未提供"}`,
    `性别：${profile.gender || "未提供"}`,
    `出生城市：${profile.city || "未提供"}`,
    chartSummary
  ].join("\n");
}

function buildBaziAgentFallback(profile, chart) {
  const seed = hashValue([
    profile.name || "命主",
    profile.birthdate || "1997-08-04",
    profile.birthtime || "酉时",
    profile.city || "杭州",
    profile.question || "八字排盘"
  ].join("|"));

  const preciseTimeMissing = !profile.birthtime || profile.birthtime === "未知";
  const cityMissing = !profile.city;

  return {
    headline: "先定排盘精度，再谈命理解读",
    overview: `${profile.name || "命主"}当前更适合先校准排盘输入：出生城市、分钟级时间、真太阳时换算和子时切分规则。很多“软件谁更准”的争议，本质上不是断法不同，而是底层排盘设置不同。${chart ? ` 当前引擎按真太阳时盘给出的四柱是 ${chart.lunar.baZi}。` : ""}`,
    chartFocus: preciseTimeMissing || cityMissing
      ? "当前信息不足以做高精度排盘，应先补齐出生地与时辰精度，再比较不同软件的盘面差异。"
      : `这张盘的优先分析顺序应是：节气月令 -> 真太阳时换算 -> 早晚子时规则 -> 调候与旺衰 -> 格局与十神。${chart ? ` 当前按真太阳时、${chart.config.ziHourMode === "split" ? "早晚子时切分" : "整段子时"} 排盘。` : ""}`,
    methodNotes: [
      methodologyChecklist[0],
      methodologyChecklist[1],
      preciseTimeMissing ? "当前缺少精确出生时辰，时柱与起运细节都应标记为不稳定。" : methodologyChecklist[2],
      cityMissing ? "当前缺少出生城市，无法严肃评估真太阳时修正。" : methodologyChecklist[3],
      chart ? `当前录入时间已换算为真太阳时 ${chart.clocks.selected}，并据此推得起运时间 ${chart.yun.start.solar}。` : "当前尚未拿到结构化排盘输出。"
    ],
    sourceNotes: [
      "穷通宝鉴：优先看季节寒暖燥湿，不把五行数量当成唯一依据。",
      "滴天髓：看气势、体用和通关，不只做静态强弱计数。",
      "三命通会与渊海子平：用于交叉验证月令、格局、时柱与十神关系。",
      chart ? `当前节气边界信息：上一节 ${chart.boundary.prevJie ? chart.boundary.prevJie.name : "无"}，下一节 ${chart.boundary.nextJie ? chart.boundary.nextJie.name : "无"}。` : "节气边界尚未接入。"
    ],
    platformComparison: platformComparisonNotes,
    calendarHints: buildSevenDayTrend(new Date(), 5).map((item) => ({
      dateLabel: item.label,
      level: item.level === "good" ? "适合复核参数" : item.level === "mid" ? "适合整理资料" : "先别急着下结论",
      note: item.title
    })),
    actions: [
      "补齐出生地、分钟级出生时间，并优先确认真太阳时换算是否准确。",
      "把问真和测测的同一命例放在相同设置下对比：真太阳时、子时规则、节气边界。",
      "把排盘差异和解盘差异分开记录，不要混在一个结论里。"
    ],
    usefulGodProfile: buildUsefulGodFallback(profile, chart),
    disclaimer: "本结果为命理研究与产品原型用的结构化建议，不构成确定性事实判断。"
  };
}

function buildUsefulGodFallback(profile, chart) {
  const empty = {
    basis: "按《渊海子平》框架，先看月令，再看日主旺衰，再定扶抑与体用。",
    sourceTitle: "渊海子平",
    summary: "当前排盘资料不足，先不急着定喜用神，宜先核对出生地和分钟级时间。",
    favorable: [],
    unfavorable: [],
    advice: ["先把输入时间和出生地核准，再做喜忌判断。"],
    caution: ["信息不全时，不要把单一五行当成绝对结论。"]
  };

  if (!chart || !chart.pillars || !chart.pillars.day) return empty;

  const elementMap = { "甲": "木", "乙": "木", "丙": "火", "丁": "火", "戊": "土", "己": "土", "庚": "金", "辛": "金", "壬": "水", "癸": "水" };
  const generateMap = { "木": "火", "火": "土", "土": "金", "金": "水", "水": "木" };
  const supportMap = { "木": "水", "火": "木", "土": "火", "金": "土", "水": "金" };
  const controlMap = { "木": "金", "火": "水", "土": "木", "金": "火", "水": "土" };
  const controlledByMap = { "木": "土", "火": "金", "土": "水", "金": "木", "水": "火" };
  const scores = { "木": 0, "火": 0, "土": 0, "金": 0, "水": 0 };
  const pillars = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.time];

  pillars.forEach((pillar, index) => {
    const stemElement = elementMap[pillar.gan];
    if (stemElement) scores[stemElement] += index === 1 ? 12 : 10;
    (pillar.hiddenGan || []).forEach((item) => {
      const hiddenElement = elementMap[item];
      if (hiddenElement) scores[hiddenElement] += index === 1 ? 6 : 4;
    });
  });

  const dayMaster = elementMap[chart.pillars.day.gan];
  if (!dayMaster) return empty;

  const supportScore = scores[dayMaster] + scores[supportMap[dayMaster]];
  const releaseScore = scores[generateMap[dayMaster]] + scores[controlMap[dayMaster]];
  const strong = supportScore >= releaseScore;

  const isSummerEarthDry =
    dayMaster === "土" &&
    ["巳", "午", "未"].includes(chart.pillars.month.zhi) &&
    (scores["火"] + scores["土"]) >= (scores["木"] + scores["金"] + scores["水"]);

  if (isSummerEarthDry) {
    return {
      basis: "按《渊海子平》框架，先看月令，再看旺衰；此盘月令在夏末未月，先看调候，再定扶抑。",
      sourceTitle: "渊海子平",
      summary: "这张盘更偏火土燥旺，喜先用水润燥降火，再借金助水通关；木不作第一喜神单独重用。",
      favorable: [
        {
          name: "水",
          role: "调候润燥",
          reason: "未月火土偏燥时，先用水降燥、缓火、松土，比直接再谈克制更稳。"
        },
        {
          name: "金",
          role: "助水通关",
          reason: "金可泄土并生水，在这类燥土盘里更适合作为第二顺手之力，而不是单独扛主轴。"
        }
      ],
      unfavorable: [
        {
          name: "火",
          role: "再添燥热",
          reason: "火再重时，会把原本已经偏燥的土气继续推高，让人更紧、更急、更难松动。"
        },
        {
          name: "土",
          role: "加厚成滞",
          reason: "土再叠加时，容易让惯性、压力和死撑感更重，不利于局面流动。"
        }
      ],
      advice: [
        "遇到压力时先降温、先观察，再决定要不要推进，不要在情绪最热的时候硬下结论。",
        "做事先拆步骤、减并行，把节奏做松一点，往往比继续加码更有效。",
        "优先做让局面流动起来的事，比如澄清信息、留出缓冲、减少硬顶。"
      ],
      caution: [
        "不要把“继续扛住”当成唯一安全感来源，硬撑只会让内耗更厚。",
        "少在急躁、上头或想证明自己的时点立刻拍板。",
        "木在这张盘里不是第一顺位，不适合脱离水单独猛加。"
      ]
    };
  }

  const favorableElements = strong
    ? [generateMap[dayMaster], controlMap[dayMaster]]
    : [dayMaster, supportMap[dayMaster]];
  const unfavorableElements = strong
    ? [dayMaster, supportMap[dayMaster]]
    : [generateMap[dayMaster], controlMap[dayMaster]];

  const roleForElement = (element, isFavorable) => {
    if (isFavorable && strong) {
      if (element === generateMap[dayMaster]) return "泄秀疏气";
      return "制衡收束";
    }
    if (isFavorable) {
      if (element === dayMaster) return "扶助日主";
      return "生扶回气";
    }
    if (element === dayMaster) return "同气再叠";
    return "再度助旺";
  };

  const reasonForElement = (element, isFavorable) => {
    if (isFavorable && strong) {
      if (element === generateMap[dayMaster]) return `这张盘当前同气与生扶偏多，用${element}先把过满的力量疏开，比继续硬顶更稳。`;
      return `${element}能对日主形成必要制衡，让做事方式从“过满”回到有节制。`;
    }
    if (isFavorable) {
      if (element === dayMaster) return `日主力量偏弱时，先要让主轴站稳，${element}更适合作为先手。`;
      return `${element}能先把底气补回来，再谈输出和承担。`;
    }
    if (element === dayMaster) return `${element}再加重时，容易把原本的惯性和执拗继续放大。`;
    return `${element}当前更容易放大消耗与压力，不适合再当主导方向。`;
  };

  const adviceByElement = {
    "木": "做决定前先拆成两到三步，给自己一点伸展空间，不要一次把目标压满。",
    "火": "需要表达时，先说重点，再说情绪，别把证明自己放在第一位。",
    "土": "先稳住边界和作息，再谈承担更多责任，避免用硬扛换安全感。",
    "金": "把任务切分清楚，减少同时推进，清晰比速度更重要。",
    "水": "遇到压力时先降温和观察，不要在情绪最高点直接下结论。"
  };

  const cautionByElement = {
    "木": "不要因为想证明成长，就临时加码太多目标。",
    "火": "别把一时的情绪张力误当成必须立刻行动的信号。",
    "土": "少用死撑和反复自责来换稳定感，这只会让压力更厚。",
    "金": "避免把自己切得太碎，过度挑剔会让行动力下降。",
    "水": "不要一直拖着不说，回避会把压力留到后面一起爆发。"
  };

  const favorable = favorableElements.map((element) => ({
    name: element,
    role: roleForElement(element, true),
    reason: reasonForElement(element, true)
  }));

  const unfavorable = unfavorableElements.map((element) => ({
    name: element,
    role: roleForElement(element, false),
    reason: reasonForElement(element, false)
  }));

  const advice = favorableElements.map((element) => adviceByElement[element]).filter(Boolean);
  const caution = unfavorableElements.map((element) => cautionByElement[element]).filter(Boolean);

  return {
    basis: "按《渊海子平》框架，先看月令，再看日主旺衰，再定扶抑与体用。",
    sourceTitle: "渊海子平",
    summary: strong
      ? `这张盘当前更像日主偏旺，喜先疏、先泄、先收束，再谈继续加码。`
      : `这张盘当前更像日主偏弱，喜先扶、先补、先稳住主轴，再谈输出与承担。`,
    favorable,
    unfavorable,
    advice,
    caution
  };
}

module.exports = {
  baziAgentSchema,
  usefulGodSchema,
  sourceCatalog,
  methodologyChecklist,
  platformComparisonNotes,
  buildBaziAgentPrompt,
  buildUsefulGodPrompt,
  buildBaziAgentFallback,
  buildUsefulGodFallback
};
