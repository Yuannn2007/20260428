// Hand Pose Detection with ml5.js
// https://thecodingtrain.com/tracks/ml5js-beginners-guide/ml5/hand-pose

let video;
let handPose;
let hands = [];
let webglStatus = "檢測中...";
let modelStatus = "模型載入中...";
let bubbles = []; // 儲存水泡物件的陣列

function preload() {
}

function mousePressed() {
  console.log(hands);
}

function gotHands(results) {
  hands = results;
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  // 檢查瀏覽器 WebGL 支援度
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    webglStatus = gl ? "✅ WebGL: 支援" : "❌ WebGL: 不支援 (辨識功能需要 WebGL)";
  } catch (e) {
    webglStatus = "❌ WebGL: 檢查出錯";
  }

  video = createCapture(VIDEO, { flipped: true });
  video.hide();

  // 初始化模型，並透過回呼函式 (Callback) 更新狀態
  handPose = ml5.handPose({ flipped: true }, () => {
    modelStatus = "✅ 模型: 載入成功";
    // 確定模型載入後才開始偵測影像
    handPose.detectStart(video, gotHands);
  });
}

function draw() {
  background('#e7c6ff');

  // 在畫布置中上方顯示文字
  push();
  fill(0);
  noStroke();
  textSize(32);
  textAlign(CENTER, TOP);
  text("414730951黃元璽", width / 2, 20);
  pop();

  // 計算顯示影像的大小（畫布的 50%）與置中位置
  let w = width * 0.5;
  let h = height * 0.5;
  let x = (width - w) / 2;
  let y = (height - h) / 2;

  // 在畫面上方顯示除錯訊息
  push();
  fill(0);
  textSize(16);
  textAlign(LEFT, TOP);
  text(webglStatus, 20, 20);
  text(modelStatus, 20, 45);
  pop();

  image(video, x, y, w, h);

  // Ensure at least one hand is detected
  if (hands.length > 0) {
    for (let hand of hands) {
      if (hand.confidence > 0.1) {
        // 先將所有關鍵點座標轉換為畫面上的實際位置
        let points = hand.keypoints.map(kp => ({
          x: map(kp.x, 0, video.width, x, x + w),
          y: map(kp.y, 0, video.height, y, y + h)
        }));

        // 設定連線顏色與粗細
        stroke(hand.handedness === "Left" ? color(255, 0, 255) : color(255, 255, 0));
        strokeWeight(3);

        // 定義需要串接的編號群組 (大拇指、食指、中指、無名指、小指)
        let connections = [
          [0, 1, 2, 3, 4],
          [5, 6, 7, 8],
          [9, 10, 11, 12],
          [13, 14, 15, 16],
          [17, 18, 19, 20]
        ];

        // 繪製線段
        for (let group of connections) {
          for (let i = 0; i < group.length - 1; i++) {
            let p1 = points[group[i]];
            let p2 = points[group[i + 1]];
            line(p1.x, p1.y, p2.x, p2.y);
          }
        }

        // 在指尖 (4, 8, 12, 16, 20) 產生水泡
        let fingertips = [4, 8, 12, 16, 20];
        for (let idx of fingertips) {
          if (frameCount % 2 === 0) { // 控制水泡產生頻率
            bubbles.push({
              x: points[idx].x + random(-5, 5),
              y: points[idx].y,
              size: random(5, 15),
              speed: random(1, 3),
              opacity: 255
            });
          }
        }

        // 繪製圓點
        noStroke();
        for (let i = 0; i < points.length; i++) {
          let p = points[i];
          
          if (hand.handedness == "Left") fill(255, 0, 255);
          else fill(255, 255, 0);

          circle(p.x, p.y, 12);
        }
      }
    }
  }

  // 更新與繪製水泡
  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    b.y -= b.speed;      // 往上升
    b.opacity -= 3;      // 逐漸變透明 (模擬即將破掉)
    
    push();
    stroke(255, b.opacity);
    strokeWeight(1);
    noFill();
    circle(b.x, b.y, b.size);
    pop();

    // 當透明度歸零或超出螢幕時，移除水泡 (破掉)
    if (b.opacity <= 0 || b.y < 0) {
      bubbles.splice(i, 1);
    }
  }
}
