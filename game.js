const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2, down: false };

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
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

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