canvas.style.outline = "2px solid red";

canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = Math.round((e.clientX - r.left) * canvas.width / r.width);
    const y = Math.round((e.clientY - r.top) * canvas.height / r.height);
    console.log(`{ x: ${x}, y: ${y} },`);
});

// ficheiro para perceber em que zona do plano é que os players jogam

function debugDraw() {
    ctx.save();

    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < path.length; i++) {
        const p = path[i];

        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "white";
        ctx.fillText(i, p.x, p.y);
    }

    ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < path.length; i++) {
        const p = path[i];
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "black";
    ctx.textAlign = "left";
    for (const bot of bots) {
        ctx.fillText(`L${bot.lane} → ${bot.target} | ${bot.laps} laps`, bot.x, bot.y - 8);
    }

    ctx.restore();
}