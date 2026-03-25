const { request } = require("./api-lite");

const TOKEN_KEY = "mirror_lake_token";
const USER_KEY = "mirror_lake_user";

function getSessionToken() {
  try {
    return wx.getStorageSync(TOKEN_KEY) || "";
  } catch (error) {
    return "";
  }
}

function setSessionToken(token) {
  wx.setStorageSync(TOKEN_KEY, token);
}

function clearSessionToken() {
  wx.removeStorageSync(TOKEN_KEY);
}

function getCachedUser() {
  try {
    return wx.getStorageSync(USER_KEY) || null;
  } catch (error) {
    return null;
  }
}

function setCachedUser(user) {
  wx.setStorageSync(USER_KEY, user);
}

function clearCachedUser() {
  wx.removeStorageSync(USER_KEY);
}

function loginCode() {
  return new Promise((resolve, reject) => {
    wx.login({
      success(res) {
        if (res.code) {
          resolve(res.code);
          return;
        }
        reject(new Error("微信登录失败"));
      },
      fail(error) {
        reject(error);
      }
    });
  });
}

async function ensureLogin() {
  const cachedToken = getSessionToken();
  const cachedUser = getCachedUser();

  if (cachedToken && cachedUser) {
    return cachedUser;
  }

  const code = await loginCode();
  const response = await request({
    path: "/api/auth/login",
    method: "POST",
    data: { code }
  });

  if (!response || !response.ok || !response.token || !response.user) {
    throw new Error("登录返回异常");
  }

  setSessionToken(response.token);
  setCachedUser(response.user);
  return response.user;
}

module.exports = {
  TOKEN_KEY,
  USER_KEY,
  getSessionToken,
  setSessionToken,
  clearSessionToken,
  getCachedUser,
  setCachedUser,
  clearCachedUser,
  ensureLogin
};
