const { buildLifeReadingFallback } = require("./fortune");
const session = require("./session");

const API_BASE_URL = "http://127.0.0.1:8787";

function request({ path, method = "GET", data, auth = false, timeout = 30000 }) {
  return new Promise((resolve, reject) => {
    const headers = {
      "content-type": "application/json"
    };

    if (auth) {
      const token = session.getSessionToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    wx.request({
      url: `${API_BASE_URL}${path}`,
      method,
      timeout,
      header: headers,
      data,
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
          return;
        }
        reject(new Error((res.data && res.data.error) || `HTTP_${res.statusCode}`));
      },
      fail(error) {
        reject(error);
      }
    });
  });
}

async function fetchConfig() {
  return request({
    path: "/api/config"
  });
}

async function fetchAlmanac(date) {
  return request({
    path: `/api/almanac?date=${encodeURIComponent(date)}`
  });
}

async function fetchCurrentUser() {
  return request({
    path: "/api/user/me",
    auth: true
  });
}

async function updateUserProfile(payload) {
  return request({
    path: "/api/user/profile",
    method: "POST",
    data: payload,
    auth: true
  });
}

async function fetchLifeReading(payload) {
  try {
    const response = await request({
      path: "/api/fortune/reading",
      method: "POST",
      data: payload,
      auth: true
    });

    if (response && response.ok) {
      return response;
    }

    throw new Error((response && response.error) || "AI 服务暂时不可用");
  } catch (error) {
    return {
      ok: true,
      data: buildLifeReadingFallback(payload),
      meta: {
        source: "local-fallback",
        reason: error.message || "network_error"
      }
    };
  }
}

async function fetchRecords() {
  return request({
    path: "/api/records",
    auth: true
  });
}

async function saveSubscription(payload) {
  return request({
    path: "/api/subscription",
    method: "POST",
    data: payload,
    auth: true
  });
}

async function createPaymentOrder(planId) {
  return request({
    path: "/api/pay/create-order",
    method: "POST",
    data: { planId },
    auth: true
  });
}

async function confirmDemoPayment(orderNo) {
  return request({
    path: "/api/pay/mock-complete",
    method: "POST",
    data: { orderNo },
    auth: true
  });
}

async function confirmPayment(orderNo) {
  return request({
    path: "/api/pay/confirm",
    method: "POST",
    data: { orderNo },
    auth: true
  });
}

module.exports = {
  API_BASE_URL,
  request,
  fetchConfig,
  fetchAlmanac,
  fetchCurrentUser,
  updateUserProfile,
  fetchLifeReading,
  fetchRecords,
  saveSubscription,
  createPaymentOrder,
  confirmDemoPayment,
  confirmPayment
};
