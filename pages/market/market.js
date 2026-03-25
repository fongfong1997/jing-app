const {
  buildKey,
  buildDayFortune,
  buildMarketCalendar,
  buildMonthSummary
} = require("../../utils/fortune");

const FILTERS = [
  { key: "overall", label: "综合" },
  { key: "career", label: "事业" },
  { key: "wealth", label: "财势" },
  { key: "love", label: "情感" },
  { key: "travel", label: "出行" }
];

Page({
  data: {
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    filters: FILTERS,
    activeFilter: "overall",
    currentYear: 0,
    currentMonthIndex: 0,
    monthLabel: "",
    calendarDays: [],
    selectedDay: null,
    summary: null
  },

  onLoad(query) {
    const today = new Date();
    const activeDate = query && query.date
      ? this.keyToDate(query.date)
      : today;
    this.refreshPage(new Date(activeDate.getFullYear(), activeDate.getMonth(), 1), activeDate.getDate());
  },

  keyToDate(key) {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day);
  },

  refreshPage(monthDate, selectedDayNumber) {
    const market = buildMarketCalendar(monthDate, this.data.activeFilter);
    const dayNumber = selectedDayNumber || 1;
    const activeDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayNumber);
    const selectedDay = this.decorateSelectedDay(activeDate, this.data.activeFilter);

    this.setData({
      currentYear: monthDate.getFullYear(),
      currentMonthIndex: monthDate.getMonth(),
      monthLabel: `${monthDate.getFullYear()}年${monthDate.getMonth() + 1}月`,
      calendarDays: market.days.map((item) => {
        if (item.empty) return item;
        return {
          ...item,
          isActive: item.day === dayNumber,
          levelClass: `level-${item.level}`
        };
      }),
      selectedDay,
      summary: {
        averageScore: market.averageScore,
        bestDays: market.bestDays.map((item) => `${monthDate.getMonth() + 1}/${item.day}`),
        cautionDays: market.cautionDays.map((item) => `${monthDate.getMonth() + 1}/${item.day}`),
        monthTheme: buildMonthSummary(monthDate).theme
      }
    });
  },

  decorateSelectedDay(date, filterKey) {
    const fortune = buildDayFortune(date);
    const filterTitle = FILTERS.find((item) => item.key === filterKey);
    const filterName = filterTitle ? filterTitle.label : "综合";

    return {
      key: fortune.key,
      dateLabel: `${date.getMonth() + 1}月${date.getDate()}日`,
      filterName,
      score: fortune.score,
      title: fortune.title,
      levelText: fortune.level === "good" ? "高势窗口" : fortune.level === "mid" ? "平衡窗口" : "收势窗口",
      opening: fortune.copy,
      good: fortune.good,
      bad: fortune.bad,
      cues: [
        `适合：${fortune.good[0]}、${fortune.good[1]}`,
        `慎做：${fortune.bad[0]}、${fortune.bad[1]}`,
        `当日提示：${fortune.quote}`
      ]
    };
  },

  selectFilter(event) {
    const { key } = event.currentTarget.dataset;
    const monthDate = new Date(this.data.currentYear, this.data.currentMonthIndex, 1);
    const active = this.data.selectedDay ? this.keyToDate(this.data.selectedDay.key) : new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    this.setData({ activeFilter: key });
    this.refreshPage(monthDate, active.getDate());
  },

  selectDay(event) {
    const { key, day } = event.currentTarget.dataset;
    if (!key || key.indexOf("empty-") === 0) return;
    const monthDate = new Date(this.data.currentYear, this.data.currentMonthIndex, 1);
    this.refreshPage(monthDate, Number(day));
  },

  prevMonth() {
    const monthDate = new Date(this.data.currentYear, this.data.currentMonthIndex - 1, 1);
    this.refreshPage(monthDate, 1);
  },

  nextMonth() {
    const monthDate = new Date(this.data.currentYear, this.data.currentMonthIndex + 1, 1);
    this.refreshPage(monthDate, 1);
  },

  goCalendarPage() {
    wx.redirectTo({
      url: `/pages/index/index?date=${this.data.selectedDay ? this.data.selectedDay.key : buildKey(this.data.currentYear, this.data.currentMonthIndex, 1)}`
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
  }
});
