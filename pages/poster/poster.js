Page({
  data: {
    poster: null,
    tempFilePath: ""
  },

  onLoad() {
    const poster = wx.getStorageSync("poster_payload");
    this.setData({ poster });
  },

  onReady() {
    this.drawPoster();
  },

  drawPoster() {
    const poster = this.data.poster || {
      title: "镜湖今日运势",
      subtitle: "镜湖命书",
      score: "88",
      summary: "风平浪静，宜稳中求进。",
      quote: "门会在你停止猜测、开始敲门的时候打开。",
      tags: ["日历", "命盘", "签语"]
    };

    const ctx = wx.createCanvasContext("posterCanvas", this);
    ctx.setFillStyle("#6a4a3d");
    ctx.fillRect(0, 0, 600, 960);

    ctx.setFillStyle("#ead9bf");
    roundRect(ctx, 40, 40, 520, 880, 28);
    ctx.fill();

    ctx.setFillStyle("#7b4135");
    ctx.setFontSize(18);
    ctx.fillText("镜湖命书", 74, 96);

    ctx.setFillStyle("#26211c");
    ctx.setFontSize(36);
    ctx.fillText(poster.title || "", 74, 160);
    ctx.setFontSize(20);
    ctx.fillText(poster.subtitle || "", 74, 200);

    ctx.setFillStyle("#7b4135");
    roundRect(ctx, 410, 92, 104, 104, 20);
    ctx.fill();
    ctx.setFillStyle("#fff2dd");
    ctx.setFontSize(38);
    ctx.fillText(poster.score || "", 438, 152);

    ctx.setFillStyle("#5d5147");
    ctx.setFontSize(22);
    wrapText(ctx, poster.summary || "", 74, 280, 452, 34);

    ctx.setFillStyle("#26211c");
    ctx.setFontSize(24);
    ctx.fillText("镜湖低语", 74, 438);
    ctx.setFillStyle("#5d5147");
    wrapText(ctx, poster.quote || "", 74, 486, 452, 34);

    (poster.tags || []).slice(0, 4).forEach((tag, index) => {
      const x = 74 + (index % 2) * 168;
      const y = 640 + Math.floor(index / 2) * 56;
      ctx.setFillStyle("#f5ecde");
      roundRect(ctx, x, y, 132, 40, 18);
      ctx.fill();
      ctx.setFillStyle("#7b4135");
      ctx.setFontSize(18);
      ctx.fillText(tag, x + 18, y + 25);
    });

    ctx.setFillStyle("#7b4135");
    ctx.setFontSize(20);
    ctx.fillText("扫码进入镜湖历，查看你的运势日历与人生命盘", 74, 820);
    ctx.setStrokeStyle("#7b4135");
    ctx.strokeRect(74, 842, 86, 86);
    ctx.setFontSize(12);
    ctx.fillText("QR", 106, 892);

    ctx.draw(false, () => {
      wx.canvasToTempFilePath({
        canvasId: "posterCanvas",
        fileType: "png",
        success: (res) => {
          this.setData({
            tempFilePath: res.tempFilePath
          });
        }
      }, this);
    });
  },

  savePoster() {
    if (!this.data.tempFilePath) {
      wx.showToast({
        title: "海报还在生成",
        icon: "none"
      });
      return;
    }

    wx.saveImageToPhotosAlbum({
      filePath: this.data.tempFilePath,
      success: () => {
        wx.showToast({
          title: "已保存到相册",
          icon: "success"
        });
      },
      fail: (error) => {
        wx.showToast({
          title: error.errMsg || "保存失败",
          icon: "none"
        });
      }
    });
  },

  goBack() {
    wx.navigateBack({
      fail() {
        wx.redirectTo({
          url: "/pages/index/index"
        });
      }
    });
  },

  onShareAppMessage() {
    return {
      title: "我在镜湖历生成了一张运势海报",
      path: "/pages/index/index"
    };
  },

  onShareTimeline() {
    return {
      title: "我在镜湖历生成了一张运势海报"
    };
  }
});

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = String(text || "").split("");
  let line = "";
  let currentY = y;
  chars.forEach((char) => {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = char;
      currentY += lineHeight;
    } else {
      line = test;
    }
  });
  if (line) {
    ctx.fillText(line, x, currentY);
  }
}
