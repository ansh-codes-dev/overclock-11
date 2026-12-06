const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2, down: false };
const bullets = [];
const state = {
    overclock: 1.0,
    fireTimer: 0,
    shake: 0
};

canvas.addEventListener("mousedown", () => { mouse.down = true; });
window.addEventListener("mouseup", () => { mouse.down = false; });
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    vx: 0,
    vy: 0,
    radius: 16,
    speed: 280,
    angle: 0
};

window.addEventListener("keydown", (e) => { keys[e.code] = true; });
window.addEventListener("keyup", (e) => { keys[e.code] = false; });

canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});
function fireWeapon() {
    const level = Math.floor(state.overclock);
    const pellets = 1 + Math.floor(level / 3);
    const spread = 0.04 * level;
    const recoilForce = 150 + level * 68;

    for (let i = 0; i < pellets; i++) {
        const angle = player.angle + (Math.random() - 0.5) * spread;
        bullets.push({
            x: player.x + Math.cos(player.angle) * 22,
            y: player.y + Math.sin(player.angle) * 22,
            vx: Math.cos(angle) * (650 + level * 30),
            vy: Math.sin(angle) * (650 + level * 30),
            life: 1.2
        });
    }

    player.vx -= Math.cos(player.angle) * recoilForce;
    player.vy -= Math.sin(player.angle) * recoilForce;
    state.overclock = Math.min(11.0, state.overclock + 0.42);
    state.shake = Math.min(18, level * 1.4);
}
function update(dt) {
    let ax = 0;
    let ay = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) ay -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) ay += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) ax -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) ax += 1;

    player.vx += ax * player.speed * dt * 8;
    player.vy += ay * player.speed * dt * 8;
    player.vx *= 0.92;
    player.vy *= 0.9;

    player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x + player.vx * dt));
    player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y + player.vy * dt));
    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    state.fireTimer -= dt;
    state.shake = Math.max(0, state.shake - dt * 45);

    if (mouse.down && state.fireTimer <= 0) {
        fireWeapon();
        state.fireTimer = Math.max(0.04, 0.26 - state.overclock * 0.02);
    } else if (!mouse.down) {
        state.overclock = Math.max(1.0, state.overclock - dt * 2.2);
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        if (b.x < 0 || b.x > canvas.width) b.vx *= -1;
        if (b.y < 0 || b.y > canvas.height) b.vy *= -1;
        if (b.life <= 0) bullets.splice(i, 1);
    }
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if (state.shake > 0) {
        ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    ctx.fillStyle = state.overclock >= 10 ? "#ff3b30" : "#facc15";
    for (const b of bullets) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, -4, 24, 8);
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ff3b30";
    ctx.fill();
    ctx.restore();

    ctx.restore();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px monospace";
    ctx.fillText(`OVERCLOCK: ${state.overclock.toFixed(1)} / 11.0`, 20, 32);
}

let lastTime = performance.now();
function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);