const {
  fetchLifeReading,
  fetchCurrentUser,
  createPaymentOrder,
  confirmDemoPayment,
  confirmPayment
} = require("../../utils/api");
const { buildLifeReadingFallback } = require("../../utils/fortune");
const session = require("../../utils/session");

const birthtimeOptions = ["子时", "丑时", "寅时", "卯时", "辰时", "巳时", "午时", "未时", "申时", "酉时", "戌时", "亥时"];
const genderOptions = ["未设", "女", "男", "非二元"];
const focusOptions = [
  { key: "overall", label: "整体命势" },
  { key: "career", label: "事业" },
  { key: "love", label: "感情" },
  { key: "wealth", label: "财运" },
  { key: "health", label: "身心" }
];

Page({
  data: {
    selectedDate: "",
    name: "林清和",
    lifeInitial: "林",
    birthdate: "1996-08-17",
    birthtimeIndex: 4,
    genderIndex: 0,
    city: "上海",
    question: "未来一年我应该如何调整事业方向？",
    focus: "overall",
    focusOptions,
    birthtimeOptions,
    genderOptions,
    isLoading: false,
    aiMetaText: "尚未开始解读",
    user: null,
    premium: false,
    premiumLoading: false,
    reading: buildLifeReadingFallback({
      name: "林清和",
      birthdate: "1996-08-17",
      birthtime: "辰时",
      gender: "未设",
      focus: "overall",
      question: "未来一年我应该如何调整事业方向？"
    })
  },

  onLoad(query) {
    this.setData({
      selectedDate: query.date || ""
    });
    this.loadUserState();
  },

  onShow() {
    this.loadUserState();
  },

  async loadUserState() {
    try {
      await session.ensureLogin();
      const response = await fetchCurrentUser();
      if (response && response.ok) {
        this.setData({
          user: response.user,
          premium: response.user.premium
        });
      }
    } catch (error) {}
  },

  onNameInput(event) {
    const name = event.detail.value;
    this.setData({
      name,
      lifeInitial: (name || "命").slice(0, 1)
    });
  },

  onBirthdateChange(event) {
    this.setData({ birthdate: event.detail.value });
  },

  onBirthtimeChange(event) {
    this.setData({ birthtimeIndex: Number(event.detail.value) });
  },

  onGenderChange(event) {
    this.setData({ genderIndex: Number(event.detail.value) });
  },

  onCityInput(event) {
    this.setData({ city: event.detail.value });
  },

  onQuestionInput(event) {
    this.setData({ question: event.detail.value });
  },

  selectFocus(event) {
    this.setData({ focus: event.currentTarget.dataset.focus });
  },

  fillSample() {
    this.setData({
      name: "苏晚晴",
      lifeInitial: "苏",
      birthdate: "1994-02-08",
      birthtimeIndex: 9,
      genderIndex: 1,
      city: "杭州",
      focus: "love",
      question: "我今年是否会进入一段值得长期经营的关系？"
    });
  },

  async generateReading() {
    const payload = {
      name: this.data.name.trim(),
      birthdate: this.data.birthdate,
      birthtime: this.data.birthtimeOptions[this.data.birthtimeIndex],
      gender: this.data.genderOptions[this.data.genderIndex],
      city: this.data.city.trim(),
      focus: this.data.focus,
      question: this.data.question.trim(),
      selectedDate: this.data.selectedDate
    };

    if (!payload.name || !payload.birthdate || !payload.question) {
      wx.showToast({
        title: "请先填写姓名、生日和问题",
        icon: "none"
      });
      return;
    }

    this.setData({
      isLoading: true,
      aiMetaText: "AI 正在推演命盘..."
    });

    try {
      const result = await fetchLifeReading(payload);
      const metaText = result.meta && result.meta.source === "openai"
        ? `AI 已生成 · 模型 ${result.meta.model || ""}`.trim()
        : "已切换为本地演示解读";

      this.setData({
        reading: result.data,
        aiMetaText: `${metaText} · 已写入历史命盘`
      });
    } catch (error) {
      this.setData({
        reading: buildLifeReadingFallback(payload),
        aiMetaText: "AI 服务异常，已展示本地演示解读"
      });
    } finally {
      this.setData({
        isLoading: false
      });
    }
  },

  async unlockPremium() {
    this.setData({
      premiumLoading: true
    });

    try {
      const response = await createPaymentOrder("premium_year");
      if (!response.ok) {
        throw new Error(response.error || "创建订单失败");
      }

      if (response.demoMode) {
        await confirmDemoPayment(response.orderNo);
        await this.loadUserState();
        wx.showToast({
          title: "开发态已解锁高级版",
          icon: "none"
        });
        return;
      }

      await new Promise((resolve, reject) => {
        wx.requestPayment({
          ...response.payment,
          success: resolve,
          fail: reject
        });
      });

      await confirmPayment(response.orderNo);
      await this.loadUserState();
      wx.showToast({
        title: "支付成功",
        icon: "success"
      });
    } catch (error) {
      wx.showToast({
        title: error.errMsg || error.message || "支付未完成",
        icon: "none"
      });
    } finally {
      this.setData({
        premiumLoading: false
      });
    }
  },

  openPoster() {
    wx.setStorageSync("poster_payload", {
      type: "life",
      title: this.data.reading.headline,
      subtitle: this.data.name || "镜湖旅人",
      score: this.data.reading.dimensions && this.data.reading.dimensions[0] ? String(this.data.reading.dimensions[0].score) : "",
      summary: this.data.reading.overview,
      quote: this.data.reading.lifeTheme,
      tags: (this.data.reading.actions || []).slice(0, 3)
    });
    wx.navigateTo({
      url: "/pages/poster/poster"
    });
  },

  goProfilePage() {
    wx.redirectTo({
      url: "/pages/profile/profile"
    });
  },

  goMarketPage() {
    wx.redirectTo({
      url: "/pages/market/market"
    });
  },

  goChartPage() {
    wx.redirectTo({
      url: "/pages/chart/chart"
    });
  },

  goBackHome() {
    wx.redirectTo({
      url: "/pages/index/index"
    });
  },

  onShareAppMessage() {
    return {
      title: this.data.reading.headline,
      path: `/pages/life/life?date=${this.data.selectedDate}`
    };
  },

  onShareTimeline() {
    return {
      title: this.data.reading.headline,
      query: `date=${this.data.selectedDate}`
    };
  },

  showComingSoon() {
    wx.showToast({
      title: "该页原型待扩展",
      icon: "none"
    });
  }
});
