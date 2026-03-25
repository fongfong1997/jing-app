const {
  fetchConfig,
  fetchCurrentUser,
  fetchRecords,
  updateUserProfile,
  saveSubscription,
  createPaymentOrder,
  confirmDemoPayment,
  confirmPayment
} = require("../../utils/api");
const session = require("../../utils/session");

Page({
  data: {
    user: null,
    config: null,
    nickname: "",
    profileInitial: "命",
    city: "",
    records: [],
    subscriptions: [],
    loading: true,
    saving: false
  },

  onLoad() {
    this.loadPage();
  },

  onShow() {
    this.loadPage();
  },

  async loadPage() {
    this.setData({ loading: true });
    try {
      await session.ensureLogin();
      const [configRes, userRes, recordRes] = await Promise.all([
        fetchConfig(),
        fetchCurrentUser(),
        fetchRecords()
      ]);

      this.setData({
        config: configRes.config,
        user: userRes.user,
        nickname: userRes.user.nickname || "",
        profileInitial: (userRes.user.nickname || "命").slice(0, 1),
        city: userRes.user.city || "",
        subscriptions: userRes.subscriptions || [],
        records: recordRes.records || []
      });
    } catch (error) {
      wx.showToast({
        title: error.message || "加载失败",
        icon: "none"
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  onNicknameInput(event) {
    this.setData({ nickname: event.detail.value });
  },

  onCityInput(event) {
    this.setData({ city: event.detail.value });
  },

  async saveProfile() {
    this.setData({ saving: true });
    try {
      const response = await updateUserProfile({
        nickname: this.data.nickname,
        city: this.data.city
      });
      this.setData({
        user: response.user,
        profileInitial: (response.user.nickname || "命").slice(0, 1)
      });
      session.setCachedUser(response.user);
      wx.showToast({
        title: "资料已保存",
        icon: "success"
      });
    } catch (error) {
      wx.showToast({
        title: error.message || "保存失败",
        icon: "none"
      });
    } finally {
      this.setData({ saving: false });
    }
  },

  async subscribeDaily() {
    const templateId = this.data.config && this.data.config.subscribeTemplates && this.data.config.subscribeTemplates.daily;
    if (!templateId || templateId.indexOf("TEMPLATE_ID_") === 0) {
      wx.showToast({
        title: "请先配置真实订阅模板 ID",
        icon: "none"
      });
      return;
    }

    try {
      const result = await new Promise((resolve, reject) => {
        wx.requestSubscribeMessage({
          tmplIds: [templateId],
          success: resolve,
          fail: reject
        });
      });

      await saveSubscription({
        templateId,
        result,
        remindTime: "08:30"
      });

      wx.showToast({
        title: "提醒订阅结果已保存",
        icon: "none"
      });
      this.loadPage();
    } catch (error) {
      wx.showToast({
        title: error.errMsg || error.message || "订阅未完成",
        icon: "none"
      });
    }
  },

  async unlockPremium() {
    try {
      const response = await createPaymentOrder("premium_year");
      if (response.demoMode) {
        await confirmDemoPayment(response.orderNo);
        wx.showToast({
          title: "开发态已解锁",
          icon: "none"
        });
        this.loadPage();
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
      wx.showToast({
        title: "支付成功",
        icon: "success"
      });
      this.loadPage();
    } catch (error) {
      wx.showToast({
        title: error.errMsg || error.message || "支付未完成",
        icon: "none"
      });
    }
  },

  goLifePage() {
    wx.navigateTo({
      url: "/pages/life/life"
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

  goCalendarPage() {
    wx.redirectTo({
      url: "/pages/index/index"
    });
  },

  showComingSoon() {
    wx.showToast({
      title: "设置项将在下一版补齐",
      icon: "none"
    });
  },

  onShareAppMessage() {
    return {
      title: "我的镜湖命簿",
      path: "/pages/profile/profile"
    };
  },

  onShareTimeline() {
    return {
      title: "我的镜湖命簿"
    };
  }
});
