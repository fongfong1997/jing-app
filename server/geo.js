const fs = require("node:fs");
const path = require("node:path");
const { find } = require("geo-tz");
const { DateTime } = require("luxon");

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const GEO_USER_AGENT = process.env.GEO_USER_AGENT || "mirror-lake-fortune/1.0 (+local-dev)";
const CACHE_PATH = path.join(__dirname, ".cache", "geo-cache.json");

const CITY_FALLBACK = Object.freeze({
  "北京": { latitude: 39.9042, longitude: 116.4074 },
  "上海": { latitude: 31.2304, longitude: 121.4737 },
  "广州": { latitude: 23.1291, longitude: 113.2644 },
  "深圳": { latitude: 22.5431, longitude: 114.0579 },
  "杭州": { latitude: 30.2741, longitude: 120.1551 },
  "南京": { latitude: 32.0603, longitude: 118.7969 },
  "苏州": { latitude: 31.2989, longitude: 120.5853 },
  "天津": { latitude: 39.0842, longitude: 117.2000 },
  "重庆": { latitude: 29.5630, longitude: 106.5516 },
  "成都": { latitude: 30.5728, longitude: 104.0668 },
  "武汉": { latitude: 30.5928, longitude: 114.3055 },
  "西安": { latitude: 34.3416, longitude: 108.9398 },
  "长沙": { latitude: 28.2282, longitude: 112.9388 },
  "青岛": { latitude: 36.0671, longitude: 120.3826 },
  "厦门": { latitude: 24.4798, longitude: 118.0894 },
  "昆明": { latitude: 25.0389, longitude: 102.7183 },
  "香港": { latitude: 22.3193, longitude: 114.1694 },
  "台北": { latitude: 25.0330, longitude: 121.5654 },
  "新加坡": { latitude: 1.3521, longitude: 103.8198 },
  "东京": { latitude: 35.6762, longitude: 139.6503 },
  "首尔": { latitude: 37.5665, longitude: 126.9780 },
  "伦敦": { latitude: 51.5072, longitude: -0.1276 },
  "纽约": { latitude: 40.7128, longitude: -74.0060 },
  "洛杉矶": { latitude: 34.0522, longitude: -118.2437 },
  "温哥华": { latitude: 49.2827, longitude: -123.1207 },
  "悉尼": { latitude: -33.8688, longitude: 151.2093 }
});

const CITY_ALIASES = Object.freeze({
  "beijing": "北京",
  "shanghai": "上海",
  "guangzhou": "广州",
  "shenzhen": "深圳",
  "hangzhou": "杭州",
  "nanjing": "南京",
  "suzhou": "苏州",
  "tianjin": "天津",
  "chongqing": "重庆",
  "chengdu": "成都",
  "wuhan": "武汉",
  "xian": "西安",
  "xi'an": "西安",
  "changsha": "长沙",
  "qingdao": "青岛",
  "xiamen": "厦门",
  "kunming": "昆明",
  "hong kong": "香港",
  "hongkong": "香港",
  "taipei": "台北",
  "singapore": "新加坡",
  "tokyo": "东京",
  "seoul": "首尔",
  "london": "伦敦",
  "new york": "纽约",
  "newyork": "纽约",
  "los angeles": "洛杉矶",
  "losangeles": "洛杉矶",
  "vancouver": "温哥华",
  "sydney": "悉尼"
});

async function resolveGeoContext({ city, latitude, longitude, birthParts }) {
  const explicitLat = Number(latitude);
  const explicitLng = Number(longitude);

  let location;
  if (isValidLatitude(explicitLat) && isValidLongitude(explicitLng)) {
    location = {
      latitude: explicitLat,
      longitude: explicitLng,
      displayName: city || `${explicitLat},${explicitLng}`,
      geoSource: "explicit"
    };
  } else {
    location = await geocodePlace(city);
  }

  const timezone = resolveTimezone(location.latitude, location.longitude);
  const timezoneContext = resolveTimezoneContext(timezone, birthParts);

  return {
    ...location,
    timezone,
    timezoneSource: "geo_tz",
    timezoneOffsetMinutes: timezoneContext.currentOffsetMinutes,
    standardOffsetMinutes: timezoneContext.standardOffsetMinutes,
    daylightSavingMinutes: timezoneContext.daylightSavingMinutes,
    isInDST: timezoneContext.isInDST
  };
}

async function geocodePlace(place) {
  const query = String(place || "").trim();
  const normalizedQuery = normalizePlaceKey(query);
  const fallbackKey = CITY_ALIASES[normalizedQuery] || query;
  if (!query) {
    return {
      latitude: 30.2741,
      longitude: 120.1551,
      displayName: "杭州",
      geoSource: "default"
    };
  }

  const cache = readCache();
  if (cache[query]) {
    return {
      ...cache[query],
      geoSource: "cache"
    };
  }
  if (cache[normalizedQuery]) {
    return {
      ...cache[normalizedQuery],
      geoSource: "cache"
    };
  }

  try {
    const result = await fetchNominatim(query);
    const stored = {
      latitude: result.latitude,
      longitude: result.longitude,
      displayName: result.displayName
    };
    cache[query] = stored;
    cache[normalizedQuery] = stored;
    writeCache(cache);
    return {
      ...stored,
      geoSource: "nominatim"
    };
  } catch (error) {
    if (CITY_FALLBACK[fallbackKey]) {
      return {
        ...CITY_FALLBACK[fallbackKey],
        displayName: fallbackKey,
        geoSource: "fallback_map"
      };
    }
    throw new Error(`地理解析失败：${query}`);
  }
}

async function fetchNominatim(query) {
  const url = new URL(NOMINATIM_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", "zh-CN");

  const response = await fetch(url, {
    signal: AbortSignal.timeout(4000),
    headers: {
      "User-Agent": GEO_USER_AGENT,
      "Accept-Language": "zh-CN"
    }
  });

  if (!response.ok) {
    throw new Error(`Nominatim HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (!Array.isArray(payload) || payload.length === 0) {
    throw new Error("Nominatim 无匹配结果");
  }

  const first = payload[0];
  return {
    latitude: Number(first.lat),
    longitude: Number(first.lon),
    displayName: first.display_name || query
  };
}

function normalizePlaceKey(value) {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function resolveTimezone(latitude, longitude) {
  const zones = find(latitude, longitude);
  if (!Array.isArray(zones) || zones.length === 0) {
    throw new Error("无法根据坐标解析时区");
  }
  return zones[0];
}

function resolveTimezoneContext(timezone, birthParts) {
  const dt = DateTime.fromObject({
    year: birthParts.year,
    month: birthParts.month,
    day: birthParts.day,
    hour: birthParts.hour,
    minute: birthParts.minute,
    second: birthParts.second
  }, { zone: timezone });

  const year = birthParts.year;
  const standardOffsets = new Map();
  const allOffsets = new Map();
  for (let month = 1; month <= 12; month += 1) {
    const sample = DateTime.fromObject({ year, month, day: 15, hour: 12 }, { zone: timezone });
    allOffsets.set(sample.offset, (allOffsets.get(sample.offset) || 0) + 1);
    if (!sample.isInDST) {
      standardOffsets.set(sample.offset, (standardOffsets.get(sample.offset) || 0) + 1);
    }
  }

  let standardOffsetMinutes = dt.offset;
  let sourceMap = standardOffsets.size > 0 ? standardOffsets : allOffsets;
  let maxCount = -1;
  for (const [offset, count] of sourceMap.entries()) {
    if (count > maxCount) {
      standardOffsetMinutes = offset;
      maxCount = count;
    }
  }

  return {
    currentOffsetMinutes: dt.offset,
    standardOffsetMinutes,
    daylightSavingMinutes: dt.offset - standardOffsetMinutes,
    isInDST: dt.isInDST
  };
}

function readCache() {
  try {
    if (!fs.existsSync(CACHE_PATH)) return {};
    return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
  } catch {
    return {};
  }
}

function writeCache(cache) {
  const dir = path.dirname(CACHE_PATH);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
}

function isValidLatitude(value) {
  return Number.isFinite(value) && value >= -90 && value <= 90;
}

function isValidLongitude(value) {
  return Number.isFinite(value) && value >= -180 && value <= 180;
}

module.exports = {
  resolveGeoContext
};
