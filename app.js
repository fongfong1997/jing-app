const session = require("./utils/session");

App({
  globalData: {
    user: null,
    config: null
  },

  async onLaunch() {
    try {
      const user = await session.ensureLogin();
      this.globalData.user = user;
    } catch (error) {
      this.globalData.user = session.getCachedUser();
    }
  }
});
