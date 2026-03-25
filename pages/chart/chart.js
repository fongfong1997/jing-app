const session = require("../../utils/session");
const { buildPersonalDayFortune } = require("../../utils/fortune");

function buildDefaultProfile(user) {
  const nickname = user && user.nickname ? user.nickname : "命主";
  const city = user && user.city ? user.city : "杭州";

  return {
    name: nickname,
    initial: nickname.slice(0, 1),
    gender: "女",
    birthdate: "1997-08-04",
    birthtime: "酉时",
    city,
    focus: "overall"
  };
}

Page({
  data: {
    owner: buildDefaultProfile(),
    pillars: [
      { label: "年柱", stem: "丁", branch: "丑", tenGod: "正印", hidden: "己 癸 辛" },
      { label: "月柱", stem: "丁", branch: "未", tenGod: "正印", hidden: "己 丁 乙" },
      { label: "日柱", stem: "戊", branch: "寅", tenGod: "日主", hidden: "甲 丙 戊" },
      { label: "时柱", stem: "辛", branch: "酉", tenGod: "伤官", hidden: "辛" }
    ],
    elements: [
      { label: "木", tone: "wood", percent: 18, bar: "18%" },
      { label: "火", tone: "fire", percent: 27, bar: "27%" },
      { label: "土", tone: "earth", percent: 34, bar: "34%" },
      { label: "金", tone: "metal", percent: 15, bar: "15%" },
      { label: "水", tone: "water", percent: 6, bar: "6%" }
    ],
    coreTags: ["日主戊土", "火土偏旺", "宜水润局", "木可疏土", "金为辅助"],
    currentLuck: {
      title: "当前阶段主题",
      summary: "先收拢主线，再做扩张。命主属于越到后面越见势、越稳定越有辨识度的类型。",
      decade: "大运节奏：先稳结构，再放大成果",
      year: "流年提示：今年更适合做取舍、重排优先级和修正关系边界。"
    },
    todayReading: null
  },

  onLoad() {
    const user = session.getCachedUser();
    const owner = buildDefaultProfile(user);
    const todayReading = buildPersonalDayFortune(owner, new Date());
    this.setData({
      owner,
      todayReading
    });
  },

  goCalendarPage() {
    wx.redirectTo({
      url: "/pages/index/index"
    });
  },

  goMarketPage() {
    wx.redirectTo({
      url: "/pages/market/market"
    });
  },

  goProfilePage() {
    wx.redirectTo({
      url: "/pages/profile/profile"
    });
  },

  goLifePage() {
    wx.navigateTo({
      url: "/pages/life/life"
    });
  }
});
