/* ════ HISTORY CHART (canvas) ════ */
function strokePath(ctx, points, close) {
  ctx.beginPath();
  points.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  if (close) ctx.closePath();
}

function drawGrid(ctx, w, h) {
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  [0.2, 0.4, 0.6, 0.8].forEach((level) => {
    ctx.beginPath();
    ctx.moveTo(30, h * level);
    ctx.lineTo(w - 15, h * level);
    ctx.stroke();
  });
}

function fillArea(ctx, points, yStart, yEnd) {
  const gradient = ctx.createLinearGradient(0, yEnd, 0, yStart);
  gradient.addColorStop(0, 'rgba(201, 168, 76, 0.25)');
  gradient.addColorStop(1, 'rgba(201, 168, 76, 0)');
  ctx.fillStyle = gradient;
  const first = points[0];
  const last = points[points.length - 1];
  strokePath(ctx, [[first[0], yStart], ...points, [last[0], yStart]], true);
  ctx.fill();
}

function drawMarkers(ctx, points) {
  points.forEach(([x, y]) => {
    [['#0d0d0d', 6], ['#e8c97a', 4]].forEach(([color, radius]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

function drawHistoryChart() {
  const canvas = document.getElementById('history-chart');
  const ctx = canvas.getContext('2d');
  const placeholder = document.getElementById('chart-placeholder');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state.sessions.length < 2) {
    placeholder.style.display = 'block';
    return;
  }
  placeholder.style.display = 'none';

  // Match the internal canvas size to its display size
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

  const [w, h] = [rect.width, rect.height];
  drawGrid(ctx, w, h);

  const [xStart, xEnd, yStart, yEnd] = [35, w - 20, h - 20, 20];
  const last = state.sessions.length - 1;
  // Canvas origin is top-left, so Y is inverted
  const points = state.sessions.map((s, i) => [
    xStart + (i / last) * (xEnd - xStart),
    yStart - (s.composite / 100) * (yStart - yEnd),
  ]);

  ctx.strokeStyle = '#c9a84c';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  strokePath(ctx, points, false);
  ctx.stroke();

  fillArea(ctx, points, yStart, yEnd);
  drawMarkers(ctx, points);
}
