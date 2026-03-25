const { Solar, LunarUtil } = require("lunar-javascript");
const { resolveGeoContext } = require("./geo");

const DEFAULT_PRECISION_CONFIG = Object.freeze({
  clockMode: "true_solar",
  timezoneOffsetMinutes: 480,
  daylightSavingMinutes: 0,
  ziHourMode: "split",
  yearBoundaryMode: "li_chun_exact",
  monthBoundaryMode: "jie_qi_exact",
  yunCalculationMode: "minute",
  gender: 0
});

const SHICHEN_TO_TIME = Object.freeze({
  "子": { hour: 23, minute: 30, second: 0, label: "子时" },
  "丑": { hour: 1, minute: 30, second: 0, label: "丑时" },
  "寅": { hour: 3, minute: 30, second: 0, label: "寅时" },
  "卯": { hour: 5, minute: 30, second: 0, label: "卯时" },
  "辰": { hour: 7, minute: 30, second: 0, label: "辰时" },
  "巳": { hour: 9, minute: 30, second: 0, label: "巳时" },
  "午": { hour: 11, minute: 30, second: 0, label: "午时" },
  "未": { hour: 13, minute: 30, second: 0, label: "未时" },
  "申": { hour: 15, minute: 30, second: 0, label: "申时" },
  "酉": { hour: 17, minute: 30, second: 0, label: "酉时" },
  "戌": { hour: 19, minute: 30, second: 0, label: "戌时" },
  "亥": { hour: 21, minute: 30, second: 0, label: "亥时" }
});

async function buildBaziChart(payload) {
  const normalized = normalizeInput(payload);
  const geo = await resolveGeoContext({
    city: normalized.city,
    latitude: payload.latitude,
    longitude: payload.longitude,
    birthParts: normalized.clockParts
  });
  normalized.geo = geo;
  normalized.config.timezoneOffsetMinutes = normalizeInteger(
    payload.timezoneOffsetMinutes,
    geo.standardOffsetMinutes
  );
  normalized.config.daylightSavingMinutes = normalizeInteger(
    payload.daylightSavingMinutes ?? payload.dstMinutes,
    geo.daylightSavingMinutes
  );
  const civilParts = normalized.clockParts;
  const correctedClock = buildCorrectedClock(civilParts, normalized.config, geo.longitude);
  const chartParts = correctedClock.selectedParts;
  const solar = Solar.fromYmdHms(
    chartParts.year,
    chartParts.month,
    chartParts.day,
    chartParts.hour,
    chartParts.minute,
    chartParts.second
  );
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  eightChar.setSect(normalized.config.ziHourMode === "split" ? 1 : 2);

  const pillars = buildConfiguredPillars(lunar, eightChar, normalized.config);
  const boundary = buildBoundaryInfo(lunar, solar);
  const yun = buildYunInfo(eightChar, normalized.config.gender, normalized.config.yunCalculationMode);

  return {
    input: {
      birthdate: normalized.birthdate,
      birthtime: normalized.birthtime,
      city: normalized.city,
      latitude: geo.latitude,
      longitude: geo.longitude,
      longitudeSource: geo.geoSource,
      timezone: geo.timezone,
      timezoneSource: geo.timezoneSource,
      timePrecision: normalized.timePrecision
    },
    config: {
      clockMode: normalized.config.clockMode,
      timezoneOffsetMinutes: normalized.config.timezoneOffsetMinutes,
      daylightSavingMinutes: normalized.config.daylightSavingMinutes,
      ziHourMode: normalized.config.ziHourMode,
      yearBoundaryMode: normalized.config.yearBoundaryMode,
      monthBoundaryMode: normalized.config.monthBoundaryMode,
      yunCalculationMode: normalized.config.yunCalculationMode,
      gender: normalized.config.gender
    },
    geo: {
      displayName: geo.displayName,
      latitude: roundNumber(geo.latitude, 6),
      longitude: roundNumber(geo.longitude, 6),
      timezone: geo.timezone,
      timezoneOffsetMinutes: geo.timezoneOffsetMinutes,
      standardOffsetMinutes: geo.standardOffsetMinutes,
      daylightSavingMinutes: geo.daylightSavingMinutes,
      isInDST: geo.isInDST
    },
    clocks: {
      civil: formatDateTime(civilParts),
      standard: formatDateTime(correctedClock.standardParts),
      localMeanSolar: formatDateTime(correctedClock.localMeanSolarParts),
      trueSolar: formatDateTime(correctedClock.trueSolarParts),
      selected: formatDateTime(correctedClock.selectedParts)
    },
    corrections: {
      standardMeridian: roundNumber(correctedClock.standardMeridian, 4),
      longitudeCorrectionMinutes: roundNumber(correctedClock.longitudeCorrectionMinutes, 2),
      equationOfTimeMinutes: roundNumber(correctedClock.equationOfTimeMinutes, 2),
      daylightSavingMinutes: normalized.config.daylightSavingMinutes,
      totalAppliedMinutes: roundNumber(correctedClock.totalAppliedMinutes, 2)
    },
    pillars,
    lunar: {
      solar: solar.toYmdHms(),
      lunarDate: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
      zodiac: lunar.getYearShengXiao(),
      baZi: `${pillars.year.value} ${pillars.month.value} ${pillars.day.value} ${pillars.time.value}`,
      naYin: [pillars.year.naYin, pillars.month.naYin, pillars.day.naYin, pillars.time.naYin],
      xunKong: {
        year: pillars.year.xunKong,
        month: pillars.month.xunKong,
        day: pillars.day.xunKong,
        time: pillars.time.xunKong
      }
    },
    boundary,
    yun,
    notes: buildNotes(normalized, correctedClock, boundary)
  };
}

async function buildComparison(payload, variants) {
  const selectedVariants = Array.isArray(variants) && variants.length
    ? variants
    : [
      { key: "civil_baseline", label: "标准钟表时", overrides: { clockMode: "civil", ziHourMode: "whole", yunCalculationMode: "traditional" } },
      { key: "true_solar_professional", label: "真太阳时专业版", overrides: { clockMode: "true_solar", ziHourMode: "split", yunCalculationMode: "minute" } }
    ];

  const charts = [];
  for (const variant of selectedVariants) {
    const chart = await buildBaziChart({ ...payload, ...variant.overrides });
    charts.push({
      key: variant.key,
      label: variant.label,
      chart
    });
  }

  const [base, ...rest] = charts;
  return {
    base,
    variants: rest.map((item) => ({
      key: item.key,
      label: item.label,
      changed: diffPillars(base.chart.pillars, item.chart.pillars),
      chart: item.chart
    }))
  };
}

function normalizeInput(payload) {
  const birthdate = String(payload.birthdate || payload.date || "").trim();
  const birthtime = String(payload.birthtime || payload.time || "").trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdate)) {
    throw new Error("出生日期需要使用 YYYY-MM-DD");
  }

  const clockParts = parseBirthClock(birthdate, birthtime);
  return {
    birthdate,
    birthtime,
    city: String(payload.city || "").trim(),
    timePrecision: clockParts.precision,
    clockParts: clockParts.parts,
    config: {
      clockMode: normalizeClockMode(payload.clockMode, payload.useTrueSolarTime),
      timezoneOffsetMinutes: DEFAULT_PRECISION_CONFIG.timezoneOffsetMinutes,
      daylightSavingMinutes: DEFAULT_PRECISION_CONFIG.daylightSavingMinutes,
      ziHourMode: normalizeZiHourMode(payload.ziHourMode),
      yearBoundaryMode: normalizeYearBoundaryMode(payload.yearBoundaryMode),
      monthBoundaryMode: normalizeMonthBoundaryMode(payload.monthBoundaryMode),
      yunCalculationMode: normalizeYunCalculationMode(payload.yunCalculationMode),
      gender: normalizeGender(payload.gender)
    }
  };
}

function parseBirthClock(birthdate, birthtime) {
  const [year, month, day] = birthdate.split("-").map(Number);

  const exact = birthtime.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (exact) {
    const hour = Number(exact[1]);
    const minute = Number(exact[2]);
    const second = Number(exact[3] || 0);
    validateClock(hour, minute, second);
    return {
      precision: exact[3] ? "second" : "minute",
      parts: { year, month, day, hour, minute, second }
    };
  }

  if (/晚子|子初/.test(birthtime)) {
    return {
      precision: "shichen",
      parts: { year, month, day, hour: 23, minute: 30, second: 0 }
    };
  }

  if (/早子|子正/.test(birthtime)) {
    return {
      precision: "shichen",
      parts: { year, month, day, hour: 0, minute: 30, second: 0 }
    };
  }

  const shichen = birthtime.match(/([子丑寅卯辰巳午未申酉戌亥])时/);
  if (shichen) {
    const mapped = SHICHEN_TO_TIME[shichen[1]];
    return {
      precision: "shichen",
      parts: {
        year,
        month,
        day,
        hour: mapped.hour,
        minute: mapped.minute,
        second: mapped.second
      }
    };
  }

  throw new Error("出生时间需要使用 HH:mm、HH:mm:ss，或传统时辰如“酉时”");
}

function validateClock(hour, minute, second) {
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
    throw new Error("出生时间不合法");
  }
}

function normalizeClockMode(clockMode, useTrueSolarTime) {
  if (typeof useTrueSolarTime === "boolean") {
    return useTrueSolarTime ? "true_solar" : "civil";
  }
  const text = String(clockMode || "").trim();
  if (text === "civil" || text === "mean_solar" || text === "true_solar") {
    return text;
  }
  return DEFAULT_PRECISION_CONFIG.clockMode;
}

function normalizeZiHourMode(value) {
  return String(value || "").trim() === "whole" ? "whole" : DEFAULT_PRECISION_CONFIG.ziHourMode;
}

function normalizeYearBoundaryMode(value) {
  const text = String(value || "").trim();
  if (text === "spring_festival" || text === "li_chun_day" || text === "li_chun_exact") {
    return text;
  }
  return DEFAULT_PRECISION_CONFIG.yearBoundaryMode;
}

function normalizeMonthBoundaryMode(value) {
  return String(value || "").trim() === "jie_qi_day" ? "jie_qi_day" : DEFAULT_PRECISION_CONFIG.monthBoundaryMode;
}

function normalizeYunCalculationMode(value) {
  return String(value || "").trim() === "traditional" ? "traditional" : DEFAULT_PRECISION_CONFIG.yunCalculationMode;
}

function normalizeInteger(value, fallback) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.trunc(numeric) : fallback;
}

function normalizeGender(value) {
  if (value === 1 || value === "1" || value === "男" || value === "male" || value === "Male") {
    return 1;
  }
  return 0;
}

function buildCorrectedClock(civilParts, config, longitude) {
  const standardMeridian = config.timezoneOffsetMinutes / 60 * 15;
  const standardParts = addMinutes(civilParts, -config.daylightSavingMinutes);
  const longitudeCorrectionMinutes = (longitude - standardMeridian) * 4;
  const localMeanSolarParts = addMinutes(standardParts, longitudeCorrectionMinutes);
  const equationOfTimeMinutes = getEquationOfTimeMinutes(localMeanSolarParts);
  const trueSolarParts = addMinutes(localMeanSolarParts, equationOfTimeMinutes);

  let selectedParts = civilParts;
  let totalAppliedMinutes = 0;
  if (config.clockMode === "mean_solar") {
    selectedParts = localMeanSolarParts;
    totalAppliedMinutes = -config.daylightSavingMinutes + longitudeCorrectionMinutes;
  } else if (config.clockMode === "true_solar") {
    selectedParts = trueSolarParts;
    totalAppliedMinutes = -config.daylightSavingMinutes + longitudeCorrectionMinutes + equationOfTimeMinutes;
  }

  return {
    standardMeridian,
    standardParts,
    localMeanSolarParts,
    trueSolarParts,
    selectedParts,
    longitudeCorrectionMinutes,
    equationOfTimeMinutes,
    totalAppliedMinutes
  };
}

function getEquationOfTimeMinutes(parts) {
  const date = partsToUtcDate(parts);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1, 0, 0, 0);
  const dayOfYear = Math.floor((date.getTime() - yearStart) / 86400000) + 1;
  const fractionalHour = parts.hour + parts.minute / 60 + parts.second / 3600;
  const gamma = 2 * Math.PI / 365 * (dayOfYear - 1 + (fractionalHour - 12) / 24);
  return 229.18 * (
    0.000075 +
    0.001868 * Math.cos(gamma) -
    0.032077 * Math.sin(gamma) -
    0.014615 * Math.cos(2 * gamma) -
    0.040849 * Math.sin(2 * gamma)
  );
}

function partsToUtcDate(parts) {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second));
}

function addMinutes(parts, deltaMinutes) {
  const date = partsToUtcDate(parts);
  const adjusted = new Date(date.getTime() + Math.round(deltaMinutes * 60000));
  return {
    year: adjusted.getUTCFullYear(),
    month: adjusted.getUTCMonth() + 1,
    day: adjusted.getUTCDate(),
    hour: adjusted.getUTCHours(),
    minute: adjusted.getUTCMinutes(),
    second: adjusted.getUTCSeconds()
  };
}

function formatDateTime(parts) {
  return [
    String(parts.year).padStart(4, "0"),
    String(parts.month).padStart(2, "0"),
    String(parts.day).padStart(2, "0")
  ].join("-") + " " + [
    String(parts.hour).padStart(2, "0"),
    String(parts.minute).padStart(2, "0"),
    String(parts.second).padStart(2, "0")
  ].join(":");
}

function buildConfiguredPillars(lunar, eightChar, config) {
  const yearValue = selectYearPillar(lunar, config.yearBoundaryMode);
  const monthValue = selectMonthPillar(lunar, config.monthBoundaryMode);
  const dayValue = eightChar.getDay();
  const timeValue = eightChar.getTime();
  const dayGan = dayValue.charAt(0);

  return {
    year: buildPillarMeta("年柱", yearValue, dayGan),
    month: buildPillarMeta("月柱", monthValue, dayGan),
    day: buildPillarMeta("日柱", dayValue, dayGan),
    time: buildPillarMeta("时柱", timeValue, dayGan)
  };
}

function selectYearPillar(lunar, mode) {
  if (mode === "spring_festival") return lunar.getYearInGanZhi();
  if (mode === "li_chun_day") return lunar.getYearInGanZhiByLiChun();
  return lunar.getYearInGanZhiExact();
}

function selectMonthPillar(lunar, mode) {
  if (mode === "jie_qi_day") return lunar.getMonthInGanZhi();
  return lunar.getMonthInGanZhiExact();
}

function buildPillarMeta(title, value, dayGan) {
  const gan = value.charAt(0);
  const zhi = value.charAt(1);
  const hidden = LunarUtil.ZHI_HIDE_GAN[zhi] || [];
  return {
    title,
    value,
    gan,
    zhi,
    tenGodGan: title === "日柱" ? "日主" : LunarUtil.SHI_SHEN[dayGan + gan] || "",
    tenGodZhi: hidden.map((item) => LunarUtil.SHI_SHEN[dayGan + item] || ""),
    hiddenGan: hidden,
    naYin: LunarUtil.NAYIN[value] || "",
    wuXing: `${LunarUtil.WU_XING_GAN[gan] || ""}${LunarUtil.WU_XING_ZHI[zhi] || ""}`,
    xun: LunarUtil.getXun(value),
    xunKong: LunarUtil.getXunKong(value)
  };
}

function buildBoundaryInfo(lunar, solar) {
  const current = lunar.getCurrentJieQi();
  const prevJie = lunar.getPrevJie(false);
  const nextJie = lunar.getNextJie(false);
  const prevQi = lunar.getPrevQi(false);
  const nextQi = lunar.getNextQi(false);

  const minutesFromPrevJie = prevJie ? solar.subtractMinute(prevJie.getSolar()) : null;
  const minutesToNextJie = nextJie ? nextJie.getSolar().subtractMinute(solar) : null;
  const nearestMinutes = [minutesFromPrevJie, minutesToNextJie].filter((item) => item !== null).sort((a, b) => a - b)[0];

  return {
    currentJieQi: current ? current.getName() : "",
    prevJie: prevJie ? { name: prevJie.getName(), at: prevJie.getSolar().toYmdHms() } : null,
    nextJie: nextJie ? { name: nextJie.getName(), at: nextJie.getSolar().toYmdHms() } : null,
    prevQi: prevQi ? { name: prevQi.getName(), at: prevQi.getSolar().toYmdHms() } : null,
    nextQi: nextQi ? { name: nextQi.getName(), at: nextQi.getSolar().toYmdHms() } : null,
    hoursFromPrevJie: minutesFromPrevJie === null ? null : roundNumber(minutesFromPrevJie / 60, 2),
    hoursToNextJie: minutesToNextJie === null ? null : roundNumber(minutesToNextJie / 60, 2),
    nearBoundary: nearestMinutes !== undefined ? nearestMinutes <= 12 * 60 : false
  };
}

function buildYunInfo(eightChar, gender, yunCalculationMode) {
  const sect = yunCalculationMode === "minute" ? 2 : 1;
  const yun = eightChar.getYun(gender, sect);
  return {
    forward: yun.isForward(),
    start: {
      year: yun.getStartYear(),
      month: yun.getStartMonth(),
      day: yun.getStartDay(),
      hour: yun.getStartHour(),
      solar: yun.getStartSolar().toYmdHms()
    },
    daYun: yun.getDaYun(9).map((item) => ({
      index: item.getIndex(),
      ganZhi: item.getGanZhi(),
      startYear: item.getStartYear(),
      endYear: item.getEndYear(),
      startAge: item.getStartAge(),
      endAge: item.getEndAge()
    }))
  };
}

function buildNotes(normalized, correctedClock, boundary) {
  const notes = [];
  if (normalized.timePrecision === "shichen") {
    notes.push("当前只提供了传统时辰，未到分钟级；时柱可以确定，但真太阳时与交运起点仍有近似误差。");
  }
  if (normalized.geo.geoSource !== "explicit") {
    notes.push(`坐标来自${normalized.geo.geoSource === "nominatim" ? "在线地理解析" : normalized.geo.geoSource === "cache" ? "本地缓存" : normalized.geo.geoSource === "fallback_map" ? "城市回退库" : "默认值"}；如需严肃比盘，建议直接填写出生地经纬度。`);
  }
  if (normalized.config.clockMode === "civil") {
    notes.push("当前仍停留在录入时间层，尚未切到真太阳时分析模式。");
  } else if (normalized.config.clockMode === "mean_solar") {
    notes.push("当前已做经度修正，但尚未加入均时差；如要正式分析，建议继续换算到真太阳时。");
  } else {
    notes.push("当前按真太阳时排盘：已综合夏令时、标准经线、出生地经度与均时差。");
  }
  if (normalized.config.ziHourMode === "split") {
    notes.push("当前采用早晚子时切分，23:00 后的晚子时按次日换日。");
  } else {
    notes.push("当前采用整段子时不换日。");
  }
  if (boundary.nearBoundary) {
    notes.push("当前时间点靠近节气交接，月柱和起运判断要优先核对边界时刻。");
  }
  if (Math.abs(correctedClock.totalAppliedMinutes) >= 20) {
    notes.push("修正后的时间偏移超过 20 分钟，这种命例更要以真太阳时盘为准。");
  }
  if (normalized.geo.daylightSavingMinutes !== 0) {
    notes.push(`当前出生地在该时刻存在 DST / 夏令时，已自动修正 ${normalized.geo.daylightSavingMinutes} 分钟。`);
  }
  return notes;
}

function diffPillars(base, target) {
  return ["year", "month", "day", "time"]
    .filter((key) => base[key].value !== target[key].value)
    .map((key) => ({
      pillar: key,
      from: base[key].value,
      to: target[key].value
    }));
}

function roundNumber(value, digits) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

module.exports = {
  DEFAULT_PRECISION_CONFIG,
  buildBaziChart,
  buildComparison
};
