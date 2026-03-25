const API_BASE_URL = "http://127.0.0.1:8787";

function request({ path, method = "GET", data, timeout = 30000 }) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${API_BASE_URL}${path}`,
      method,
      timeout,
      header: {
        "content-type": "application/json"
      },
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

module.exports = {
  API_BASE_URL,
  request
};
