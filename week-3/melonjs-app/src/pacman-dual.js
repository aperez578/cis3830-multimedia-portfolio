export function initDualPacman({
  canvasId = "pacman-canvas",
  coordsId = "coords",
  stateId = "game-state"
} = {}) {
  const canvas = document.getElementById(canvasId);
  const coordsEl = document.getElementById(coordsId);
  const stateEl = document.getElementById(stateId);
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const keys = new Set();

  const pacman = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 14,
    speed: 2.6,
    vx: 0,
    vy: 0,
    angle: 0,
    mouth: 0.25,
    mouthDir: 1,
    mode: "PATROL"
  };

  window.addEventListener("keydown", (e) => {
    keys.add(e.key.toLowerCase());
    if (e.key.toLowerCase() === "m") {
      pacman.mode = pacman.mode === "PATROL" ? "CHASE" : "PATROL";
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    pacman.x = Math.max(pacman.radius, Math.min(canvas.width - pacman.radius, e.clientX - rect.left));
    pacman.y = Math.max(pacman.radius, Math.min(canvas.height - pacman.radius, e.clientY - rect.top));
    pacman.mode = "CHASE";
  });

  function update() {
    let dx = 0;
    let dy = 0;
    if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
    if (keys.has("arrowright") || keys.has("d")) dx += 1;
    if (keys.has("arrowup") || keys.has("w")) dy -= 1;
    if (keys.has("arrowdown") || keys.has("s")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      pacman.vx = (dx / len) * pacman.speed;
      pacman.vy = (dy / len) * pacman.speed;
      pacman.angle = Math.atan2(pacman.vy, pacman.vx);
      pacman.mode = "CHASE";
    } else {
      pacman.vx *= 0.85;
      pacman.vy *= 0.85;
      if (Math.hypot(pacman.vx, pacman.vy) < 0.15) {
        pacman.vx = 0;
        pacman.vy = 0;
        pacman.mode = "PATROL";
      }
    }

    pacman.x = Math.max(pacman.radius, Math.min(canvas.width - pacman.radius, pacman.x + pacman.vx));
    pacman.y = Math.max(pacman.radius, Math.min(canvas.height - pacman.radius, pacman.y + pacman.vy));

    pacman.mouth += 0.04 * pacman.mouthDir;
    if (pacman.mouth > 0.35 || pacman.mouth < 0.05) pacman.mouthDir *= -1;

    if (coordsEl) {
      coordsEl.textContent = `x: ${Math.round(pacman.x)}, y: ${Math.round(pacman.y)}`;
    }
    if (stateEl) {
      stateEl.textContent = pacman.mode;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    for (let gx = 40; gx < canvas.width; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, canvas.height);
      ctx.stroke();
    }
    for (let gy = 40; gy < canvas.height; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(canvas.width, gy);
      ctx.stroke();
    }

    const mouthAngle = pacman.mouth * Math.PI;
    ctx.save();
    ctx.translate(pacman.x, pacman.y);
    ctx.rotate(pacman.angle);
    ctx.fillStyle = pacman.mode === "CHASE" ? "#fde047" : "#facc15";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, pacman.radius, mouthAngle, Math.PI * 2 - mouthAngle);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
