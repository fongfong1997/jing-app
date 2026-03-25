const {
  buildKey,
  buildDayFortune,
  buildPersonalDayFortune,
  buildCalendarDays,
  buildSevenDayTrend,
  buildMonthSummary
} = require("../../utils/fortune");
const { fetchAlmanac } = require("../../utils/api");
const session = require("../../utils/session");

Page({
  data: {
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    todayKey: "",
    selectedKey: "",
    currentYear: 0,
    currentMonthIndex: 0,
    monthLabel: "",
    calendarDays: [],
    selectedFortune: {},
    personalFortune: null,
    monthSummary: {},
    weekTrend: [],
    almanac: null,
    user: null,
    ownerProfile: null
  },

  onLoad(query) {
    const today = new Date();
    const fallbackKey = buildKey(today.getFullYear(), today.getMonth(), today.getDate());
    const todayKey = query && query.date ? query.date : fallbackKey;
    const activeDate = this.keyToDate(todayKey);
    this.setData({
      todayKey: fallbackKey,
      selectedKey: todayKey,
      currentYear: activeDate.getFullYear(),
      currentMonthIndex: activeDate.getMonth()
    });
    this.refreshPage(new Date(activeDate.getFullYear(), activeDate.getMonth(), 1), todayKey);
    session.ensureLogin().then((user) => {
      this.setData({ user });
    }).catch(() => {});
  },

  onShow() {
    const user = session.getCachedUser();
    if (user) {
      this.setData({ user });
    }
  },

  keyToDate(key) {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day);
  },

  refreshPage(monthDate, selectedKey) {
    const selectedDate = this.keyToDate(selectedKey);
    const ownerProfile = this.buildOwnerProfile();
    this.setData({
      currentYear: monthDate.getFullYear(),
      currentMonthIndex: monthDate.getMonth(),
      monthLabel: `${monthDate.getFullYear()}年${monthDate.getMonth() + 1}月`,
      calendarDays: buildCalendarDays(monthDate, selectedKey, this.data.todayKey),
      selectedKey,
      selectedFortune: buildDayFortune(selectedDate),
      personalFortune: buildPersonalDayFortune(ownerProfile, selectedDate),
      monthSummary: buildMonthSummary(monthDate),
      weekTrend: buildSevenDayTrend(selectedDate, 7),
      ownerProfile
    });
    this.loadAlmanac(selectedKey);
  },

  buildOwnerProfile() {
    const user = session.getCachedUser();
    return {
      name: (user && user.nickname) || "命主",
      birthdate: "1997-08-04",
      birthtime: "酉时",
      city: (user && user.city) || "杭州",
      focus: "overall"
    };
  },

  async loadAlmanac(dateKey) {
    try {
      const response = await fetchAlmanac(dateKey);
      if (response && response.ok) {
        this.setData({
          almanac: response.data
        });
      }
    } catch (error) {}
  },

  selectDay(event) {
    const { key } = event.currentTarget.dataset;
    if (!key || key.indexOf("empty-") === 0) return;
    const selectedDate = this.keyToDate(key);
    this.refreshPage(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1), key);
  },

  prevMonth() {
    const monthDate = new Date(this.data.currentYear, this.data.currentMonthIndex - 1, 1);
    const selectedKey = buildKey(monthDate.getFullYear(), monthDate.getMonth(), 1);
    this.refreshPage(monthDate, selectedKey);
  },

  nextMonth() {
    const monthDate = new Date(this.data.currentYear, this.data.currentMonthIndex + 1, 1);
    const selectedKey = buildKey(monthDate.getFullYear(), monthDate.getMonth(), 1);
    this.refreshPage(monthDate, selectedKey);
  },

  goLifePage() {
    wx.navigateTo({
      url: `/pages/life/life?date=${this.data.selectedKey}`
    });
  },

  goMarketPage() {
    wx.redirectTo({
      url: `/pages/market/market?date=${this.data.selectedKey}`
    });
  },

  goChartPage() {
    wx.redirectTo({
      url: "/pages/chart/chart"
    });
  },

  goProfilePage() {
    wx.redirectTo({
      url: "/pages/profile/profile"
    });
  },

  openPoster() {
    wx.setStorageSync("poster_payload", {
      type: "calendar",
      title: this.data.selectedFortune.title,
      subtitle: this.data.selectedFortune.dateLabel,
      score: String(this.data.selectedFortune.score || ""),
      summary: this.data.selectedFortune.copy,
      quote: this.data.selectedFortune.quote,
      tags: (this.data.almanac && this.data.almanac.yi) || this.data.selectedFortune.good || []
    });
    wx.navigateTo({
      url: "/pages/poster/poster"
    });
  },

  showComingSoon() {
    wx.showToast({
      title: "该页原型待扩展",
      icon: "none"
    });
  },

  onShareAppMessage() {
    return {
      title: `${this.data.selectedFortune.dateLabel} · ${this.data.selectedFortune.title}`,
      path: `/pages/index/index?date=${this.data.selectedKey}`
    };
  },

  onShareTimeline() {
    return {
      title: `${this.data.selectedFortune.title}`,
      query: `date=${this.data.selectedKey}`
    };
  }
});
