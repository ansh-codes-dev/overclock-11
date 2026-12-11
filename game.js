const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2, down: false };
const bullets = [];
const particles = [];
const trail = [];
const enemies = [];
const pickups = [];
const popups = [];
const shockwaves = [];
const state = {
    overclock: 1.0,
    fireTimer: 0,
    shake: 0,
    started: false,
    bounceTimer: 0,
    score: 0,
    bestScore: Number(localStorage.getItem("overclock11_best") || 0),
    spawnTimer: 1.0,
    hp: 3,
    maxHp: 3,
    invulnTimer: 0,
    gameOver: false,
    coreHeat: 0,
    muted: false,
    streak: 0,
    comboTimer: 0,
    pulseTimer: 0,
    paused: false
};
let audioCtx = null;

function playShotSound(level) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = level >= 8 ? "sawtooth" : "square";

    const baseFreq = 220 + level * 55;
    osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, audioCtx.currentTime + 0.09);

    gain.gain.setValueAtTime(0.11, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.09);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.09);
}
canvas.addEventListener("mousedown", () => {
    if (!state.started) {
        state.started = true;
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
        return;
    }
    if (state.gameOver) {
        resetGame();
        return;
    }
    mouse.down = true;
});
canvas.addEventListener("contextmenu", (e) => e.preventDefault());

window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
    }
    if (e.code === "KeyP" && state.started && !state.gameOver) {
        state.paused = !state.paused;
        mouse.down = false;
    }
    if (e.code === "KeyM") {
        state.muted = !state.muted;
        if (audioCtx) {
            if (state.muted) audioCtx.suspend();
            else audioCtx.resume();
        }
    }
});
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
function playBounceSound() {
    if (!audioCtx || state.bounceTimer > 0) return;
    state.bounceTimer = 0.035;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(640, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1040, audioCtx.currentTime + 0.045);

    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.045);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.045);
}

function playExplosionSound(isPlayerHit) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    const duration = isPlayerHit ? 0.32 : 0.14;
    osc.frequency.setValueAtTime(isPlayerHit ? 140 : 190, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(28, audioCtx.currentTime + duration);

    gain.gain.setValueAtTime(isPlayerHit ? 0.22 : 0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function playPickupSound(healed) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(healed ? 440 : 520, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(healed ? 1320 : 980, audioCtx.currentTime + 0.14);

    gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.14);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.14);
}

function playComboSound(streak) {
    if (!audioCtx || state.muted) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    const baseFreq = Math.min(960, 420 + streak * 25);
    osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.4, audioCtx.currentTime + 0.16);

    gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.16);
}

function playReactorPulse() {
    if (!audioCtx || state.muted) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(72, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(34, audioCtx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.11, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
}

function resetGame() {
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
    player.vx = 0;
    player.vy = 0;
    bullets.length = 0;
    enemies.length = 0;
    pickups.length = 0;
    particles.length = 0;
    trail.length = 0;
    popups.length = 0;
    shockwaves.length = 0;
    state.overclock = 1.0;
    state.score = 0;
    state.hp = state.maxHp;
    state.invulnTimer = 0;
    state.spawnTimer = 0.8;
    state.gameOver = false;
    state.coreHeat = 0;
    state.streak = 0;
    state.comboTimer = 0;
    state.pulseTimer = 0;
    state.paused = false;
    mouse.down = false;
}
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
    playShotSound(level);
    for (let i = 0; i < 8 + level * 2; i++) {
        const sparkAngle = player.angle + (Math.random() - 0.5) * 1.4;
        const sparkSpeed = 120 + Math.random() * 280;
        particles.push({
            x: player.x + Math.cos(player.angle) * 20,
            y: player.y + Math.sin(player.angle) * 20,
            vx: Math.cos(sparkAngle) * sparkSpeed,
            vy: Math.sin(sparkAngle) * sparkSpeed,
            life: 0.25 + Math.random() * 0.2,
            maxLife: 0.45,
            color: level >= 10 ? "#ff3b30" : "#facc15"
        });
    }
}
function spawnEnemy() {
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) { x = Math.random() * canvas.width; y = -20; }
    else if (edge === 1) { x = canvas.width + 20; y = Math.random() * canvas.height; }
    else if (edge === 2) { x = Math.random() * canvas.width; y = canvas.height + 20; }
    else { x = -20; y = Math.random() * canvas.height; }

    const level = Math.floor(state.overclock);
    const roll = Math.random();
    const isHeavy = level >= 6 && roll < 0.25;
    const isDasher = !isHeavy && level >= 4 && roll < 0.55;

    enemies.push({
        x,
        y,
        radius: isHeavy ? 20 : isDasher ? 10 : 13,
        hp: isHeavy ? 3 : 1,
        speed: isHeavy ? 85 : isDasher ? 230 + level * 6 : 125 + level * 7,
        color: isHeavy ? "#ec4899" : isDasher ? "#f59e0b" : "#22c55e"
    });
}
function update(dt) {
    if (!state.started || state.gameOver || state.paused) return;

    state.bounceTimer = Math.max(0, state.bounceTimer - dt);
    state.invulnTimer = Math.max(0, state.invulnTimer - dt);

    if (state.comboTimer > 0) {
        state.comboTimer -= dt;
        if (state.comboTimer <= 0) state.streak = 0;
    }

    if (state.overclock >= 6.0) {
        state.pulseTimer -= dt;
        if (state.pulseTimer <= 0) {
            playReactorPulse();
            state.pulseTimer = Math.max(0.22, 0.68 - (state.overclock - 6.0) * 0.09);
        }
    }
    if (state.overclock >= 10.5 && mouse.down) {
        state.coreHeat += dt * 22;
        if (state.coreHeat >= 100) {
            state.coreHeat = 0;
            state.overclock = 1.0;
            state.shake = 24;
            playExplosionSound(true);
            shockwaves.push({ x: player.x, y: player.y, radius: 14, maxRadius: 320, life: 0.4, color: "#ff3b30" });
            popups.push({ x: player.x, y: player.y - 26, text: "CORE VENT!", life: 0.9, color: "#ff3b30" });
            for (const e of enemies) {
                const d = Math.hypot(e.x - player.x, e.y - player.y);
                if (d < 320 && d > 0) {
                    e.x += ((e.x - player.x) / d) * 140;
                    e.y += ((e.y - player.y) / d) * 140;
                }
            }
            for (let k = 0; k < 24; k++) {
                particles.push({
                    x: player.x, y: player.y,
                    vx: (Math.random() - 0.5) * 420,
                    vy: (Math.random() - 0.5) * 420,
                    life: 0.45, maxLife: 0.45, color: "#ff3b30"
                });
            }
        }
    } else {
        state.coreHeat = Math.max(0, state.coreHeat - dt * 35);
    }

    let ax = 0;
    let ay = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) ay -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) ay += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) ax -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) ax += 1;

    player.vx += ax * player.speed * dt * 8;
    player.vy += ay * player.speed * dt * 8;
    player.vx *= 0.92;
    player.vy *= 0.92;

    player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x + player.vx * dt));
    player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y + player.vy * dt));
    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

    trail.push({ x: player.x, y: player.y, alpha: 0.45 });
    if (trail.length > 14) trail.shift();

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.92;
        p.vy *= 0.92;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
    }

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
        if (b.x < 0 || b.x > canvas.width) {
            b.vx *= -1;
            playBounceSound();
            particles.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.2, maxLife: 0.2, color: "#38bdf8" });
        }
        if (b.y < 0 || b.y > canvas.height) {
            b.vy *= -1;
            playBounceSound();
            particles.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.2, maxLife: 0.2, color: "#38bdf8" });
        }
        if (b.life <= 0) bullets.splice(i, 1);
    }

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
        spawnEnemy();
        state.spawnTimer = Math.max(0.35, 1.4 - state.overclock * 0.08);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        const angle = Math.atan2(player.y - e.y, player.x - e.x);
        e.x += Math.cos(angle) * e.speed * dt;
        e.y += Math.sin(angle) * e.speed * dt;

        if (Math.hypot(player.x - e.x, player.y - e.y) < player.radius + e.radius) {
            enemies.splice(i, 1);
            if (state.invulnTimer <= 0) {
                state.hp -= 1;
                state.invulnTimer = 1.1;
                state.shake = 20;
                playExplosionSound(true);
                for (let k = 0; k < 18; k++) {
                    particles.push({
                        x: player.x, y: player.y,
                        vx: (Math.random() - 0.5) * 360,
                        vy: (Math.random() - 0.5) * 360,
                        life: 0.4, maxLife: 0.4, color: "#ff3b30"
                    });
                }
                if (state.hp <= 0) {
                    state.gameOver = true;
                    state.bestScore = Math.max(state.bestScore, state.score);
                    localStorage.setItem("overclock11_best", state.bestScore);
                }
            }
            continue;
        }

        for (let j = bullets.length - 1; j >= 0; j--) {
            const b = bullets[j];
            const dist = Math.hypot(b.x - e.x, b.y - e.y);
            if (dist < e.radius + 5) {
                const isRedline = state.overclock >= 10.5;
                if (!isRedline || b.pierced) {
                    bullets.splice(j, 1);
                } else {
                    b.pierced = true;
                }
                e.hp -= isRedline ? 2 : 1;
                for (let k = 0; k < 6; k++) {
                    particles.push({
                        x: e.x, y: e.y,
                        vx: (Math.random() - 0.5) * 260,
                        vy: (Math.random() - 0.5) * 260,
                        life: 0.25, maxLife: 0.25, color: e.color
                    });
                }
                if (e.hp <= 0) {
                    state.streak += 1;
                    state.comboTimer = 2.4;
                    const mult = Math.floor(state.overclock);
                    const streakBonus = Math.min(state.streak, 15) * 10;
                    const pts = (150 + streakBonus) * mult;
                    state.score += pts;
                    state.shake = Math.min(18, state.shake + 4);
                    playExplosionSound(false);

                    if (e.radius >= 18) {
                        shockwaves.push({ x: e.x, y: e.y, radius: 10, maxRadius: 115, life: 0.32, color: "#ec4899" });
                    }

                    if (state.streak > 1 && state.streak % 5 === 0) {
                        const surge = 500 * mult;
                        state.score += surge;
                        playComboSound(state.streak);
                        shockwaves.push({ x: e.x, y: e.y, radius: 10, maxRadius: 145, life: 0.36, color: "#38bdf8" });
                        popups.push({
                            x: e.x, y: e.y - 18,
                            text: `${state.streak}x SURGE +${surge}`,
                            life: 0.95,
                            color: "#38bdf8"
                        });
                    } else {
                        popups.push({
                            x: e.x, y: e.y,
                            text: `+${pts}`,
                            life: 0.75,
                            color: mult >= 10 ? "#ff3b30" : "#facc15"
                        });
                    }

                    if (Math.random() < 0.42) {
                        pickups.push({ x: e.x, y: e.y, life: 7.0 });
                    }
                    enemies.splice(i, 1);
                }
                break;
            }
        }
    }

    for (let i = pickups.length - 1; i >= 0; i--) {
        const p = pickups[i];
        p.life -= dt;
        if (p.life <= 0) {
            pickups.splice(i, 1);
            continue;
        }
        if (Math.hypot(player.x - p.x, player.y - p.y) < player.radius + 14) {
            const wasMaxed = state.overclock >= 10.8 && state.hp < state.maxHp;
            if (wasMaxed) state.hp += 1;
            state.overclock = Math.min(11.0, state.overclock + 1.2);
            state.coreHeat = Math.max(0, state.coreHeat - 45);
            const bonus = 300 * Math.floor(state.overclock);
            state.score += bonus;
            playPickupSound(wasMaxed);
            popups.push({
                x: p.x, y: p.y - 10,
                text: wasMaxed ? "SHIELD +1!" : `+${bonus}`,
                life: 0.85,
                color: wasMaxed ? "#38bdf8" : "#facc15"
            });
            for (let k = 0; k < 10; k++) {
                particles.push({
                    x: p.x, y: p.y,
                    vx: (Math.random() - 0.5) * 240,
                    vy: (Math.random() - 0.5) * 240,
                    life: 0.3, maxLife: 0.3, color: wasMaxed ? "#38bdf8" : "#facc15"
                });
            }
            pickups.splice(i, 1);
        }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
        popups[i].y -= 44 * dt;
        popups[i].life -= dt;
        if (popups[i].life <= 0) popups.splice(i, 1);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life -= dt;
        sw.radius += (sw.maxRadius - sw.radius) * 11 * dt;
        if (sw.life <= 0) shockwaves.splice(i, 1);
    }
}

function render() {
    ctx.fillStyle = "#0d111a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if (state.shake > 0) {
        ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    // Tactical arena grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Player recoil motion trail
    for (let i = 0; i < trail.length; i++) {
        const t = trail[i];
        const ratio = (i + 1) / trail.length;
        ctx.beginPath();
        ctx.arc(t.x, t.y, player.radius * ratio * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 59, 48, ${ratio * 0.22})`;
        ctx.fill();
    }

    // Glowing bullets
    ctx.shadowBlur = 12;
    ctx.shadowColor = state.overclock >= 10 ? "#ff3b30" : "#facc15";
    ctx.fillStyle = state.overclock >= 10 ? "#ff3b30" : "#facc15";
    for (const b of bullets) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // Muzzle and wall-hit sparks
    for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // Expanding shockwave rings
    for (const sw of shockwaves) {
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = Math.max(0, sw.life / 0.4);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Overclock energy cells
    for (const p of pickups) {
        const pulse = 7 + Math.sin(performance.now() / 110) * 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
        ctx.fillStyle = state.overclock >= 10.8 ? "#38bdf8" : "#facc15";
        ctx.shadowBlur = 14;
        ctx.shadowColor = state.overclock >= 10.8 ? "#38bdf8" : "#facc15";
        ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Arena enemies
    for (const e of enemies) {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fillStyle = e.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = e.color;
        ctx.fill();

        if (e.hp > 1) {
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius * (e.hp === 3 ? 0.62 : 0.38), 0, Math.PI * 2);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
    ctx.shadowBlur = 0;

    // Overdrive arena border pulse when cranked to 11
    if (state.overclock >= 10.5) {
        ctx.strokeStyle = "rgba(255, 59, 48, 0.45)";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
    }

    // Diegetic Core Heat ring around player ship
    if (state.coreHeat > 0) {
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.radius + 13, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (state.coreHeat / 100)));
        ctx.strokeStyle = state.coreHeat > 75 ? "#ff3b30" : "#f97316";
        ctx.lineWidth = 4;
        ctx.stroke();
    }

    // Player ship with outer ring (blinks during invulnerability frames)
    ctx.save();
    if (state.invulnTimer > 0 && Math.floor(performance.now() / 75) % 2 === 0) {
        ctx.globalAlpha = 0.4;
    }
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(4, -4, 24, 8);
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ff3b30";
    ctx.shadowBlur = 16;
    ctx.shadowColor = "#ff3b30";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Segmented 1-11 Overclock Bar HUD
    const barColor = state.overclock >= 10 ? "#ff3b30" : state.overclock >= 6 ? "#facc15" : "#38bdf8";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`OVERCLOCK // ${state.overclock.toFixed(1)} / 11.0`, 20, 30);

    for (let i = 1; i <= 11; i++) {
        ctx.fillStyle = state.overclock >= i ? barColor : "rgba(255, 255, 255, 0.12)";
        ctx.fillRect(20 + (i - 1) * 24, 40, 20, 10);
    }

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px monospace";
    ctx.fillText("HULL SHIELD:", 20, 72);
    for (let i = 0; i < state.maxHp; i++) {
        ctx.fillStyle = i < state.hp ? "#38bdf8" : "rgba(255, 255, 255, 0.12)";
        ctx.fillRect(122 + i * 32, 61, 26, 12);
    }
    if (state.overclock >= 10.5 || state.coreHeat > 0) {
        ctx.fillStyle = "#ff3b30";
        ctx.font = "bold 14px monospace";
        ctx.fillText("REDLINE PIERCE // CORE HEAT:", 20, 96);
        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        ctx.fillRect(20, 103, 260, 8);
        ctx.fillStyle = state.coreHeat > 75 ? "#ff3b30" : "#f97316";
        ctx.fillRect(20, 103, (state.coreHeat / 100) * 260, 8);
    }

    ctx.textAlign = "center";
    ctx.font = "bold 15px monospace";
    for (const pop of popups) {
        ctx.globalAlpha = Math.max(0, pop.life / 0.85);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    const mult = Math.floor(state.overclock);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px monospace";
    ctx.fillText(`SCORE: ${state.score}`, canvas.width - 20, 30);
    ctx.fillStyle = mult >= 10 ? "#ff3b30" : "#facc15";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`MULTIPLIER: ${mult}x`, canvas.width - 20, 52);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px monospace";
    ctx.fillText(`BEST: ${state.bestScore}  |  [P] PAUSE  |  [M] SOUND: ${state.muted ? "OFF" : "ON"}`, canvas.width - 20, 72);
    if (state.streak >= 2) {
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 15px monospace";
        ctx.fillText(`KILL STREAK: ${state.streak}x`, canvas.width - 20, 95);
        ctx.fillStyle = "rgba(56, 189, 248, 0.2)";
        ctx.fillRect(canvas.width - 150, 101, 130, 5);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(canvas.width - 150, 101, 130 * (state.comboTimer / 2.4), 5);
    }
    ctx.textAlign = "left";
    if (!state.started) {
        ctx.fillStyle = "rgba(9, 11, 16, 0.78)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 46px monospace";
        ctx.fillText("OVERCLOCK // 11", canvas.width / 2, canvas.height / 2 - 40);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "16px monospace";
        ctx.fillText("WASD / ARROWS to Move  |  HOLD CLICK to Crank to 11", canvas.width / 2, canvas.height / 2 + 5);

        if (Math.floor(performance.now() / 450) % 2 === 0) {
            ctx.fillStyle = "#ff3b30";
            ctx.font = "bold 22px monospace";
            ctx.fillText("[ CLICK TO IGNITE CORE ]", canvas.width / 2, canvas.height / 2 + 60);
        }
        ctx.textAlign = "left";
    }

    if (state.paused && !state.gameOver) {
        ctx.fillStyle = "rgba(9, 11, 16, 0.72)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.textAlign = "center";
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 36px monospace";
        ctx.fillText("REACTOR PAUSED", canvas.width / 2, canvas.height / 2 - 10);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "16px monospace";
        ctx.fillText("Press [P] to Resume", canvas.width / 2, canvas.height / 2 + 24);
        ctx.textAlign = "left";
    }

    if (state.gameOver) {
        ctx.fillStyle = "rgba(9, 11, 16, 0.84)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = "center";
        ctx.fillStyle = "#ff3b30";
        ctx.font = "bold 46px monospace";
        ctx.fillText("CORE MELTDOWN", canvas.width / 2, canvas.height / 2 - 68);

        if (state.score > 0 && state.score >= state.bestScore) {
            ctx.fillStyle = "#facc15";
            ctx.font = "bold 16px monospace";
            ctx.fillText("★ NEW REACTOR RECORD! ★", canvas.width / 2, canvas.height / 2 - 34);
        }

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 22px monospace";
        ctx.fillText(`FINAL SCORE: ${state.score}`, canvas.width / 2, canvas.height / 2 - 2);

        ctx.fillStyle = "#facc15";
        ctx.font = "18px monospace";
        ctx.fillText(`BEST SCORE: ${state.bestScore}`, canvas.width / 2, canvas.height / 2 + 28);

        if (Math.floor(performance.now() / 450) % 2 === 0) {
            ctx.fillStyle = "#38bdf8";
            ctx.font = "bold 20px monospace";
            ctx.fillText("[ PRESS R OR CLICK TO REBOOT ]", canvas.width / 2, canvas.height / 2 + 76);
        }
        ctx.textAlign = "left";
    }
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