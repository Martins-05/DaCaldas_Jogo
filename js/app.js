const canvas = document.getElementById("jogo");
const ctx = canvas.getContext("2d");

const pauseButton = document.getElementById("pause");
let paused = false;
pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Continuar" : "Pausa";
});

const laneWidth = 12;
const innerRadius = 170;
const totalImages = 6;
const totalBots = 5;
const lapsPerLevel = 3;
const countdownTime = 3;
const endMessageTime = 3;

const path = [{
        x: 236,
        y: 484
    },
    {
        x: 662,
        y: 483
    },
    {
        x: 711,
        y: 475
    },
    {
        x: 794,
        y: 404
    },
    {
        x: 818,
        y: 350
    },
    {
        x: 832,
        y: 284
    },
    {
        x: 825,
        y: 217
    },
    {
        x: 799,
        y: 153
    },
    {
        x: 793,
        y: 146
    },
    {
        x: 760,
        y: 104
    },
    {
        x: 734,
        y: 86
    },
    {
        x: 689,
        y: 70
    },
    {
        x: 665,
        y: 64
    },
    {
        x: 566,
        y: 64
    },
    {
        x: 433,
        y: 63
    },
    {
        x: 434,
        y: 59
    },
    {
        x: 212,
        y: 62
    },
    {
        x: 150,
        y: 95
    },
    {
        x: 135,
        y: 108
    },
    {
        x: 106,
        y: 138
    },
    {
        x: 88,
        y: 164
    },
    {
        x: 77,
        y: 177
    },
    {
        x: 62,
        y: 216
    },
    {
        x: 57,
        y: 247
    },
    {
        x: 59,
        y: 306
    },
    {
        x: 64,
        y: 338
    },
    {
        x: 64,
        y: 338
    },
    {
        x: 70,
        y: 362
    },
    {
        x: 88,
        y: 396
    },
    {
        x: 102,
        y: 415
    },
    {
        x: 123,
        y: 442
    },
    {
        x: 150,
        y: 459
    },
    {
        x: 172,
        y: 472
    },
    {
        x: 190,
        y: 482
    },
    {
        x: 224,
        y: 485
    }
];

const levels = [{
        name: "Nível 1",
        speed: 1.0
    },
    {
        name: "Nível 2",
        speed: 1.2
    },
    {
        name: "Nível 3",
        speed: 1.4
    },
    {
        name: "Nível 4",
        speed: 1.55
    },
    {
        name: "Final Boss - Especial Eduardo",
        speed: 1.85
    },
];

const gameState = {
    currentLevel: 0,
    speed: 1,
    state: "countdown",
    timer: 0,
    won: false,
};

const numbers = [];
for (let i = 1; i <= totalImages; i++) numbers.push(i);
numbers.sort(() => Math.random() - 0.5);

function loadImage(number) {
    const img = new Image();
    img.loaded = false;
    img.onload = () => img.loaded = true;
    img.src = `img/players/${number}.svg`;
    return img;
}

const player = {
    x: 0,
    y: 0,
    size: 80,
    speed: 300,
    point: 0,
    laps: 0,
    img: loadImage(numbers[0])
};

const allBots = [];
for (let i = 0; i < totalBots; i++) {
    allBots.push({
        x: 0,
        y: 0,
        size: 80,
        speed: 0,
        lane: i,
        target: 1,
        laps: 0,
        img: loadImage(numbers[i + 1])
    });
}

let bots = [];

function resetRunners() {
    const playerStart = pointInLane(0, bots.length);
    player.x = playerStart.x - player.size / 2;
    player.y = playerStart.y - player.size / 2;
    player.point = 0;
    player.laps = 0;
    keepInTrack(player);

    for (const bot of bots) {
        const start = pointInLane(0, bot.lane);
        bot.x = start.x - bot.size / 2;
        bot.y = start.y - bot.size / 2;
        bot.target = 1;
        bot.laps = 0;
        bot.speed = 130 + Math.random() * 60;
    }
}

const keys = {};
window.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (gameState.state === "victory" && e.key === "Enter") {
        loadLevel(0);
    }
});
window.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);

function pointInLane(index, lane) {
    const p = path[index];
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const dx = p.x - cx;
    const dy = p.y - cy;
    const dist = Math.hypot(dx, dy) || 1;

    return {
        x: p.x + (dx / dist) * lane * laneWidth,
        y: p.y + (dy / dist) * lane * laneWidth
    };
}

function moveBot(bot, time) {
    const half = bot.size / 2;
    const target = pointInLane(bot.target, bot.lane);

    const bx = bot.x + half;
    const by = bot.y + half;

    const dx = target.x - bx;
    const dy = target.y - by;
    const dist = Math.hypot(dx, dy);
    const step = bot.speed * gameState.speed * time;

    if (dist <= step) {
        bot.x = target.x - half;
        bot.y = target.y - half;

        if (bot.target === 0) {
            bot.laps++;
        }

        bot.target = (bot.target + 1) % path.length;
    } else {
        bot.x += (dx / dist) * step;
        bot.y += (dy / dist) * step;
    }
}

function keepInTrack(runner) {
    const half = runner.size / 2;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = canvas.height / 2;
    const halfStraight = canvas.width / 2 - radius;

    let px = runner.x + half;
    let py = runner.y + half;

    const sx = Math.max(cx - halfStraight, Math.min(cx + halfStraight, px));
    const sy = cy;

    let dx = px - sx;
    let dy = py - sy;
    let dist = Math.hypot(dx, dy);
    if (dist === 0) {
        dy = -1;
        dist = 1;
    }

    const maxDist = radius - half;
    const minDist = innerRadius + half;

    if (dist > maxDist) {
        px = sx + (dx / dist) * maxDist;
        py = sy + (dy / dist) * maxDist;
    } else if (innerRadius > 0 && dist < minDist) {
        px = sx + (dx / dist) * minDist;
        py = sy + (dy / dist) * minDist;
    }

    runner.x = px - half;
    runner.y = py - half;
}

function closestPoint(x, y) {
    let best = 0;
    let bestDist = Infinity;

    for (let i = 0; i < path.length; i++) {
        const d = Math.hypot(path[i].x - x, path[i].y - y);
        if (d < bestDist) {
            bestDist = d;
            best = i;
        }
    }
    return best;
}

function updatePlayerLaps() {
    const half = player.size / 2;
    const n = closestPoint(player.x + half, player.y + half);

    const advance = (n - player.point + path.length) % path.length;

    if (advance >= 1 && advance <= 3) {
        if (player.point + advance >= path.length) {
            player.laps++;
        }
        player.point = n;
    }
}

function playerProgress() {
    return player.laps * path.length + player.point;
}

function botProgress(bot) {
    const lastPoint = (bot.target - 1 + path.length) % path.length;
    return bot.laps * path.length + lastPoint;
}

function playerPosition() {
    let position = 1;
    for (const bot of bots) {
        if (botProgress(bot) > playerProgress()) position++;
    }
    return position;
}

function checkRaceEnd() {
    if (player.laps >= lapsPerLevel) {
        endRace(true);
    } else if (bots.some((bot) => bot.laps >= lapsPerLevel)) {
        endRace(false);
    }
}

function endRace(won) {
    gameState.state = "finished";
    gameState.won = won;
    gameState.timer = endMessageTime;
}

function update(time) {
    if (paused) {
        return;
    }

    if (gameState.state === "countdown") {
        gameState.timer -= time;
        if (gameState.timer <= 0) {
            gameState.state = "racing";
        }
        return;
    }

    if (gameState.state === "finished") {
        gameState.timer -= time;
        if (gameState.timer <= 0) {
            if (gameState.won) {
                nextLevel();
            } else {
                loadLevel(gameState.currentLevel);
            }
        }
        return;
    }

    if (gameState.state !== "racing") return;

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy -= 1;
    if (keys["s"] || keys["arrowdown"]) dy += 1;
    if (keys["a"] || keys["arrowleft"]) dx -= 1;
    if (keys["d"] || keys["arrowright"]) dx += 1;

    if (dx !== 0 && dy !== 0) {
        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;
    }

    player.x += dx * player.speed * time;
    player.y += dy * player.speed * time;

    keepInTrack(player);
    updatePlayerLaps();

    for (const bot of bots) {
        if (bot.laps < lapsPerLevel) {
            moveBot(bot, time);
        }
    }

    checkRaceEnd();
}

function drawRunner(runner) {
    if (runner.img.loaded) {
        ctx.drawImage(runner.img, runner.x, runner.y, runner.size, runner.size);
    } else {
        ctx.fillStyle = "#f4d35e";
        ctx.fillRect(runner.x, runner.y, runner.size, runner.size);
    }
}

function drawText(text, x, y, size) {
    ctx.font = `bold ${size}px sans-serif`;
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
}

function drawHud() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "white";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 4;

    if (gameState.state === "victory") {
        drawText("Ganhaste o jogo!", cx, cy - 20, 40);
        drawText("Carrega Enter para jogar outra vez", cx, cy + 25, 18);
        ctx.restore();
        return;
    }

    const level = levels[gameState.currentLevel];
    const currentLap = Math.min(player.laps + 1, lapsPerLevel);

    drawText(level.name, cx, cy - 60, 24);
    drawText(`Volta ${currentLap}/${lapsPerLevel}`, cx, cy - 30, 20);
    drawText(`Posição: ${playerPosition()}º/${bots.length + 1}`, cx, cy - 5, 20);

    if (gameState.state === "countdown") {
        drawText(Math.ceil(gameState.timer), cx, cy + 50, 60);
    }

    if (gameState.state === "finished") {
        const message = gameState.won ? "Ganhaste a corrida!" : "Perdeste! A repetir o nível...";
        drawText(message, cx, cy + 50, 28);
    }

    ctx.restore();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const bot of bots) {
        drawRunner(bot);
    }
    drawRunner(player);

    drawHud();

    if (typeof debugDraw === "function") {
        debugDraw();
    }
}

function loadLevel(index) {
    if (index >= levels.length) {
        gameState.state = "victory";
        return;
    }

    const level = levels[index];
    gameState.currentLevel = index;
    gameState.speed = level.speed;

    const botCount = Math.max(1, totalBots - index);
    bots = allBots.slice(0, botCount);

    resetRunners();

    gameState.state = "countdown";
    gameState.timer = countdownTime;
}

function nextLevel() {
    loadLevel(gameState.currentLevel + 1);
}

let lastTime = performance.now();

function gameLoop(nowTime) {

    const time = Math.min((nowTime - lastTime) / 1000, 0.05);
    lastTime = nowTime;

    update(time);
    draw();

    requestAnimationFrame(gameLoop);
    var myMusic;

    myMusic = new sound("music_dacaldas.mp3");
    myMusic.play();
}

loadLevel(0);
requestAnimationFrame(gameLoop);

if (jogo) {
    const myMusic = new Audio("..\audio\music_dacaldas.mp3");
    myMusic.loop = true;
    myMusic.volume = 1;

    const eventos = ["click", "keydown", "touchend"];

    function playMusic() {
        myMusic.play()
            .then(() => eventos.forEach(e => document.removeEventListener(e, playMusic)))
            .catch(err => console.log("Ainda não tocou:", err.name));
    }

    eventos.forEach(e => document.addEventListener(e, playMusic));
    playMusic();
}