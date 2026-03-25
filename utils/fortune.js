const weekdayMap = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const shortWeekdayMap = ["日", "一", "二", "三", "四", "五", "六"];
const lunarMonthNames = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月"];
const lunarDayNames = [
  "初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十",
  "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十",
  "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"
];
const moonPhases = ["新月将临", "朔后微明", "弦光渐起", "月影半明", "盈潮渐满", "望前将盛", "满月将照", "月华回落"];

const titles = {
  good: ["今日偏吉，适合启程", "门缝见光，宜主动推进", "气流顺行，宜开口争取", "旧局松动，今日可破题"],
  mid: ["风平浪静，宜稳中求进", "局势未明，先观察再行动", "平运之日，重秩序胜过冒进", "镜面微晃，适合收心整顿"],
  bad: ["雾气偏重，今日宜收敛", "回音太多，先别急着决定", "暗潮轻涌，忌情绪化回应", "门未开全，耐心比速度更重要"]
};

const copies = {
  good: [
    "镜中水面平稳，说明今日适合做出明确决定，尤其是在合作、沟通与出行方面。",
    "今天的运势像一把已经转动半圈的钥匙，你只差再往前一点点。",
    "如果你近期在等一个信号，今日更适合主动制造信号，而不是继续等待。"
  ],
  mid: [
    "今天不算大起大落，但很适合整理线索、修正计划、把内部秩序先立住。",
    "运势偏平，意味着你靠方法能赢，而不是靠突然降临的好运。",
    "镜湖没有给出强烈方向，这反而提醒你要回到自己的判断。"
  ],
  bad: [
    "水面起雾，意味着外界信息容易失真。今天更适合延迟判断，避免冲动承诺。",
    "这不是坏日子，而是提醒你收回分散的注意力，先顾好最重要的一处缺口。",
    "若你感觉事情卡顿，不必硬推。先绕开锋芒，明后日会更好发力。"
  ]
};

const destinies = [
  ["雾湖开镜", "局面虽未完全明朗，但已经露出方向。今天适合把犹豫中的计划推进一步。"],
  ["沉钟回声", "你需要听见自己真正想做的事，而不是别人期待你做什么。"],
  ["纸舟渡夜", "外部环境不算友善，但你仍有一条足够安全的细路可以前行。"],
  ["铜门半启", "重要机会不会一开始就完全敞开，先靠近、先试探，才会看见后续。"],
  ["倒影成路", "答案可能不在远方，而在你已经反复看过却迟迟未定的那个选项里。"]
];

const luckyItems = [
  ["铜钥匙", "带一点旧物感的配饰，会帮助你在谈话里更稳、更有边界。"],
  ["绿绒布", "深绿系小物有助于你缓和急躁，让判断慢下来。"],
  ["旧邮票", "今天适合保留纪念物或手写内容，它会帮你聚焦真正重要的事。"],
  ["怀表", "和时间有关的旧物象征节奏感，提醒你别被别人催着走。"],
  ["黑伞", "并非防雨，而是提示你今日需要一点心理上的遮蔽与距离。"]
];

const goodPool = ["求签", "会面", "定计划", "换头像", "写方案", "独处", "清理旧物", "轻出行", "学新东西"];
const badPool = ["硬表白", "冲动消费", "深夜决定", "翻旧账", "替人背锅", "过度社交", "仓促辞职", "冷战", "赌运"];
const stories = [
  "当你站在镜湖岸边，看见的未必是答案，而是你今天最该面对的那件事。水面不乱，说明天意并不反对你往前一步。",
  "老屋里的钟声没有催你，它只是提醒你，真正属于你的事，拖久了也还是会回来敲门。",
  "如果今天有旧念头再度浮起，不要急着压下去。它反复出现，往往因为那就是你该处理的关口。",
  "看似偶然的相遇、多出来的一句话、一个迟来的通知，都可能是今天命运递来的纸条。"
];
const quotes = [
  "“门会在你停止猜测、开始敲门的时候打开。”",
  "“所有延迟，都在迫使你看清真正想要什么。”",
  "“不是每一条路都要立刻走通，有些路先看见就够了。”",
  "“湖面只映出你愿意承认的那部分心事。”"
];
const monthlyThemes = [
  "适合慢慢聚拢分散的注意力，把主要筹码压回自己手里。",
  "这是一个适合整理关系边界的月份，越清楚，越不耗神。",
  "本月好运不靠莽撞，而靠你对节奏和顺序的判断。",
  "镜湖给出的提示是先沉住气，再挑关键节点发力。",
  "本月更利于修整旧局、优化路径，而不是四处另起炉灶。"
];

function pad(num) {
  return String(num).padStart(2, "0");
}

function buildKey(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function hashValue(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 33 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pick(pool, seed, offset) {
  return pool[(seed + offset) % pool.length];
}

function clampScore(value) {
  return Math.max(61, Math.min(95, value));
}

function levelFromScore(score) {
  if (score >= 80) return "good";
  if (score >= 66) return "mid";
  return "bad";
}

function buildPseudoLunarLabel(date, seed) {
  const lunarMonth = lunarMonthNames[(date.getMonth() + Math.floor(seed / 17)) % lunarMonthNames.length];
  const lunarDay = lunarDayNames[(date.getDate() + seed) % lunarDayNames.length];
  const phase = moonPhases[(Math.floor(date.getDate() / 4) + seed) % moonPhases.length];
  return `${lunarMonth}${lunarDay} · ${phase}`;
}

function buildDayFortune(date) {
  const key = buildKey(date.getFullYear(), date.getMonth(), date.getDate());
  const seed = hashValue(key);
  const score = 58 + (seed % 36);
  const level = levelFromScore(score);
  const destiny = pick(destinies, seed, 2);
  const lucky = pick(luckyItems, seed, 5);

  return {
    key,
    score,
    level,
    title: pick(titles[level], seed, 0),
    copy: pick(copies[level], seed, 1),
    dateLabel: `${pad(date.getMonth() + 1)}月${pad(date.getDate())}日 · ${weekdayMap[date.getDay()]}`,
    lunarLabel: buildPseudoLunarLabel(date, seed),
    levelLabel: level === "good" ? "运势等级：上吉" : level === "mid" ? "运势等级：平稳" : "运势等级：收敛",
    destinyTitle: destiny[0],
    destinyCopy: destiny[1],
    luckyItem: lucky[0],
    luckyCopy: lucky[1],
    good: [pick(goodPool, seed, 1), pick(goodPool, seed, 3), pick(goodPool, seed, 5)],
    bad: [pick(badPool, seed, 2), pick(badPool, seed, 4), pick(badPool, seed, 6)],
    story: pick(stories, seed, 3),
    quote: pick(quotes, seed, 4)
  };
}

function buildCalendarDays(currentMonth, selectedKey, todayKey) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const days = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    days.push({
      key: `empty-${year}-${month}-${i}`,
      empty: true
    });
  }

  for (let day = 1; day <= lastDate; day += 1) {
    const date = new Date(year, month, day);
    const fortune = buildDayFortune(date);
    days.push({
      key: fortune.key,
      day,
      shortLabel: fortune.level === "good" ? "吉" : fortune.level === "mid" ? "平" : "收",
      levelClass: `level-${fortune.level}`,
      isToday: fortune.key === todayKey,
      isActive: fortune.key === selectedKey,
      score: fortune.score
    });
  }

  return days;
}

function buildSevenDayTrend(startDate, length) {
  const days = [];

  for (let i = 0; i < length; i += 1) {
    const current = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
    const fortune = buildDayFortune(current);
    days.push({
      key: fortune.key,
      weekday: shortWeekdayMap[current.getDay()],
      label: `${current.getMonth() + 1}/${current.getDate()}`,
      score: fortune.score,
      level: fortune.level,
      title: fortune.title
    });
  }

  return days;
}

function buildMonthSummary(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const fortunes = [];

  for (let day = 1; day <= lastDate; day += 1) {
    fortunes.push(buildDayFortune(new Date(year, month, day)));
  }

  const sorted = fortunes.slice().sort((a, b) => b.score - a.score);
  const bestDays = sorted.slice(0, 3).map((item) => item.key.slice(8));
  const cautionDays = sorted.slice(-3).reverse().map((item) => item.key.slice(8));
  const avg = Math.round(fortunes.reduce((sum, item) => sum + item.score, 0) / fortunes.length);
  const seed = hashValue(`${year}-${month + 1}`);

  return {
    averageScore: avg,
    theme: pick(monthlyThemes, seed, 2),
    peakWindow: `${month + 1}月${Number(bestDays[0])}日左右`,
    cautionWindow: `${month + 1}月${Number(cautionDays[0])}日左右`,
    bestDays: bestDays.map((item) => `${Number(item)}日`),
    cautionDays: cautionDays.map((item) => `${Number(item)}日`)
  };
}

function buildProfileSeed(profile) {
  return hashValue([
    profile && profile.name ? profile.name : "命主",
    profile && profile.birthdate ? profile.birthdate : "1997-08-04",
    profile && profile.birthtime ? profile.birthtime : "酉时",
    profile && profile.focus ? profile.focus : "overall",
    profile && profile.city ? profile.city : "杭州"
  ].join("|"));
}

function buildPersonalDayFortune(profile, date) {
  const publicFortune = buildDayFortune(date);
  const profileSeed = buildProfileSeed(profile || {});
  const mixSeed = hashValue(`${publicFortune.key}|${profileSeed}`);
  const score = clampScore(publicFortune.score + ((mixSeed % 9) - 4));
  const level = levelFromScore(score);
  const focusLabelMap = {
    overall: "总运",
    career: "事业",
    love: "情感",
    wealth: "财势",
    health: "身心"
  };

  return {
    key: publicFortune.key,
    score,
    level,
    label: `${profile && profile.name ? profile.name : "命主"} · ${focusLabelMap[(profile && profile.focus) || "overall"]}`,
    headline: pick([
      "命主与当日气场较为契合，适合主动推进。",
      "今天更适合先收线索，再做关键判断。",
      "个人运势略高于大盘，适合把握细节机会。",
      "外局平稳，但你的个人命势更适合在傍晚前后发力。"
    ], mixSeed, 0),
    summary: pick([
      "今天适合把注意力收回到自己能掌控的事情上，越明确边界，越容易有收获。",
      "若要做重要选择，先看节奏而不是看情绪，今天的好运更偏向稳中取胜。",
      "命主今日更适合处理沟通、统筹和定计划，不适合情绪化硬碰硬。",
      "若要提升今日顺势感，先从作息、整洁和行动顺序入手。"
    ], mixSeed, 2),
    favorable: [pick(goodPool, mixSeed, 1), pick(goodPool, mixSeed, 4), pick(goodPool, mixSeed, 7)],
    caution: [pick(badPool, mixSeed, 2), pick(badPool, mixSeed, 5), pick(badPool, mixSeed, 8)],
    luckyColor: pick(["玄青", "月白", "松烟绿", "曙金", "雾蓝"], mixSeed, 4),
    luckyDirection: pick(["正东", "东南", "正南", "西南", "正北"], mixSeed, 6),
    luckyTime: pick(["07:00-09:00", "09:00-11:00", "13:00-15:00", "17:00-19:00", "21:00-23:00"], mixSeed, 9)
  };
}

function buildMarketCalendar(monthDate, viewType) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();
  const themeOffset = hashValue(viewType || "overall") % 7;
  const days = [];
  const best = [];
  const caution = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    days.push({
      key: `empty-${year}-${month}-${i}`,
      empty: true
    });
  }

  for (let day = 1; day <= lastDate; day += 1) {
    const date = new Date(year, month, day);
    const fortune = buildDayFortune(date);
    const adjustedScore = clampScore(fortune.score + (((day + themeOffset) % 5) - 2) * 2);
    const level = levelFromScore(adjustedScore);
    const item = {
      key: fortune.key,
      day,
      score: adjustedScore,
      level,
      levelText: level === "good" ? "宜推进" : level === "mid" ? "可布局" : "宜收势",
      shortTag: pick(["开", "稳", "谋", "静", "缓"], day + themeOffset, month),
      empty: false
    };
    days.push(item);
    if (level === "good") {
      best.push(item);
    } else if (level === "bad") {
      caution.push(item);
    }
  }

  best.sort((a, b) => b.score - a.score);
  caution.sort((a, b) => a.score - b.score);

  return {
    days,
    bestDays: best.slice(0, 4),
    cautionDays: caution.slice(0, 4),
    averageScore: Math.round(days.filter((item) => !item.empty).reduce((sum, item) => sum + item.score, 0) / lastDate)
  };
}

function buildLifeReadingFallback(profile) {
  const seed = hashValue([
    profile.name || "无名",
    profile.birthdate || "2000-01-01",
    profile.birthtime || "未知",
    profile.gender || "未设",
    profile.focus || "overall",
    profile.question || "无"
  ].join("|"));

  const focusMap = {
    overall: "人生整体正在从模糊期进入收束期，重点不在做更多，而在认清什么最值得你持续做。",
    career: "事业线最重要的不是换不换方向，而是你是否敢把能力集中到更高价值的赛道。",
    love: "感情课题不在缘分够不够，而在你是否能表达清楚自己真正接受什么、拒绝什么。",
    wealth: "财务成长更适合走稳健累积，不宜依赖情绪或短线刺激做判断。",
    health: "你的能量波动与作息、情绪边界高度相关，先把节律稳下来，很多问题会随之减轻。"
  };

  const phases = [
    {
      period: "未来三个月",
      title: "收拢杂音",
      advice: "减少分散投入，把时间和注意力压回一件最有潜力的主线。"
    },
    {
      period: "未来一年",
      title: "换挡提速",
      advice: "当你逐渐稳定核心方向后，会出现一次身份或资源层面的上跳机会。"
    },
    {
      period: "未来三年",
      title: "成局见形",
      advice: "长期运势不是暴冲型，而是越做越稳、越稳越有辨识度的路线。"
    }
  ];

  const dimensions = [
    {
      label: "事业",
      score: clampScore(68 + (seed % 26)),
      text: "你适合在被看见、被需要的场景里建立位置，越到后面越吃个人判断力。"
    },
    {
      label: "财运",
      score: clampScore(64 + ((seed >>> 2) % 28)),
      text: "财运更偏向靠专业、长期项目和稳定关系累积，不适合高波动赌运式选择。"
    },
    {
      label: "感情",
      score: clampScore(62 + ((seed >>> 4) % 30)),
      text: "感情走势和你的表达方式强相关，明确边界反而会吸引更稳定的关系。"
    },
    {
      label: "身心",
      score: clampScore(60 + ((seed >>> 6) % 32)),
      text: "先修复睡眠、节奏和情绪回路，再谈效率与爆发，整体状态会明显变好。"
    }
  ];

  return {
    headline: "命盘偏向后程发力，稳住内核会越来越顺",
    overview: `${profile.name || "你"}的运势不是瞬间翻盘型，而是越走越清楚、越清楚越能积势的类型。${focusMap[profile.focus || "overall"]}`,
    dayEnergy: "今天更适合做出取舍，而不是继续把所有可能性都留着。",
    lifeTheme: "先定边界，再谈扩张。你一旦把重心放回真正重要的事情，运势会快速收拢。",
    dimensions,
    stages: phases,
    lucky: {
      color: pick(["曜金", "松烟青", "云母白", "朱砂红", "玄夜蓝"], seed, 3),
      number: String(1 + (seed % 9)),
      direction: pick(["东南", "正南", "西南", "正西", "东北"], seed, 5),
      timing: pick(["清晨", "上午十点前后", "午后两点前后", "黄昏时分", "夜里九点前后"], seed, 7)
    },
    calendarHints: buildSevenDayTrend(new Date(), 5).map((item) => ({
      dateLabel: item.label,
      level: item.level === "good" ? "高机缘" : item.level === "mid" ? "可推进" : "宜放缓",
      note: item.title
    })),
    actions: [
      "把一个拖延已久的决定在三天内定下来。",
      "减少一项无意义消耗，把时间挪给真正能积累势能的事。",
      "用更直接的表达方式处理一段关键关系。"
    ],
    disclaimer: "本结果为 AI 生成的娱乐化灵感解读，不构成医疗、法律或投资建议。"
  };
}

module.exports = {
  weekdayMap,
  shortWeekdayMap,
  pad,
  buildKey,
  hashValue,
  buildDayFortune,
  buildPersonalDayFortune,
  buildCalendarDays,
  buildMarketCalendar,
  buildSevenDayTrend,
  buildMonthSummary,
  buildLifeReadingFallback
};
