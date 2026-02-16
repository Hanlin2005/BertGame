// Angry Birds Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const birdsLeftEl = document.getElementById('birds-left');
const levelEl = document.getElementById('level');
const messageEl = document.getElementById('message');
const restartBtn = document.getElementById('restart-btn');
const nextLevelBtn = document.getElementById('next-level-btn');

// Game state
let world;
let birds = [];
let currentBird = null;
let pigs = [];
let blocks = [];
let particles = [];
let score = 0;
let currentLevel = 1;
let maxLevel = 5;
let gameState = 'aiming'; // aiming, flying, waiting, won, lost
let isDragging = false;
let dragStart = null;
let dragEnd = null;
let slingshotPos = new Vec2(150, 440);
let cameraShake = 0;
let trailPoints = [];
let cloudPositions = [];
let settleTimer = 0;

// Initialize clouds
for (let i = 0; i < 6; i++) {
    cloudPositions.push({
        x: Math.random() * 1200,
        y: 40 + Math.random() * 120,
        size: 30 + Math.random() * 40,
        speed: 5 + Math.random() * 15
    });
}

// Level definitions
const levels = [
    // Level 1 - Simple introduction
    {
        birds: 3,
        structures: [
            { type: 'block', x: 750, y: 510, w: 20, h: 80, material: 'wood' },
            { type: 'block', x: 850, y: 510, w: 20, h: 80, material: 'wood' },
            { type: 'block', x: 800, y: 460, w: 120, h: 15, material: 'wood' },
            { type: 'pig', x: 800, y: 510, size: 'medium' },
        ]
    },
    // Level 2 - Two pigs
    {
        birds: 4,
        structures: [
            { type: 'block', x: 700, y: 510, w: 20, h: 80, material: 'wood' },
            { type: 'block', x: 780, y: 510, w: 20, h: 80, material: 'wood' },
            { type: 'block', x: 740, y: 460, w: 100, h: 15, material: 'wood' },
            { type: 'block', x: 880, y: 510, w: 20, h: 80, material: 'stone' },
            { type: 'block', x: 960, y: 510, w: 20, h: 80, material: 'stone' },
            { type: 'block', x: 920, y: 460, w: 100, h: 15, material: 'stone' },
            { type: 'pig', x: 740, y: 510, size: 'small' },
            { type: 'pig', x: 920, y: 510, size: 'medium' },
        ]
    },
    // Level 3 - Tower
    {
        birds: 4,
        structures: [
            { type: 'block', x: 830, y: 520, w: 80, h: 20, material: 'stone' },
            { type: 'block', x: 810, y: 495, w: 20, h: 50, material: 'wood' },
            { type: 'block', x: 850, y: 495, w: 20, h: 50, material: 'wood' },
            { type: 'block', x: 830, y: 465, w: 80, h: 15, material: 'wood' },
            { type: 'block', x: 810, y: 440, w: 20, h: 50, material: 'wood' },
            { type: 'block', x: 850, y: 440, w: 20, h: 50, material: 'wood' },
            { type: 'block', x: 830, y: 410, w: 80, h: 15, material: 'stone' },
            { type: 'pig', x: 830, y: 490, size: 'small' },
            { type: 'pig', x: 830, y: 435, size: 'medium' },
            { type: 'pig', x: 830, y: 390, size: 'small' },
        ]
    },
    // Level 4 - Fortress
    {
        birds: 5,
        structures: [
            // Left wall
            { type: 'block', x: 700, y: 510, w: 20, h: 80, material: 'stone' },
            { type: 'block', x: 700, y: 440, w: 20, h: 60, material: 'stone' },
            // Right wall
            { type: 'block', x: 950, y: 510, w: 20, h: 80, material: 'stone' },
            { type: 'block', x: 950, y: 440, w: 20, h: 60, material: 'stone' },
            // Floors
            { type: 'block', x: 825, y: 470, w: 270, h: 15, material: 'wood' },
            { type: 'block', x: 825, y: 410, w: 270, h: 15, material: 'wood' },
            // Inner columns
            { type: 'block', x: 790, y: 440, w: 15, h: 60, material: 'wood' },
            { type: 'block', x: 860, y: 440, w: 15, h: 60, material: 'wood' },
            // Roof
            { type: 'block', x: 825, y: 380, w: 140, h: 15, material: 'stone' },
            // Pigs
            { type: 'pig', x: 750, y: 510, size: 'small' },
            { type: 'pig', x: 825, y: 510, size: 'large' },
            { type: 'pig', x: 900, y: 510, size: 'small' },
            { type: 'pig', x: 825, y: 440, size: 'medium' },
        ]
    },
    // Level 5 - Final challenge
    {
        birds: 5,
        structures: [
            // Ground structure left
            { type: 'block', x: 650, y: 515, w: 60, h: 25, material: 'stone' },
            { type: 'block', x: 650, y: 490, w: 15, h: 50, material: 'wood' },
            { type: 'block', x: 690, y: 490, w: 15, h: 50, material: 'wood' },
            { type: 'block', x: 670, y: 460, w: 60, h: 15, material: 'wood' },
            // Ground structure right
            { type: 'block', x: 950, y: 515, w: 60, h: 25, material: 'stone' },
            { type: 'block', x: 930, y: 490, w: 15, h: 50, material: 'wood' },
            { type: 'block', x: 970, y: 490, w: 15, h: 50, material: 'wood' },
            { type: 'block', x: 950, y: 460, w: 60, h: 15, material: 'wood' },
            // Center castle
            { type: 'block', x: 780, y: 510, w: 20, h: 80, material: 'stone' },
            { type: 'block', x: 860, y: 510, w: 20, h: 80, material: 'stone' },
            { type: 'block', x: 820, y: 460, w: 100, h: 15, material: 'stone' },
            { type: 'block', x: 800, y: 430, w: 15, h: 60, material: 'wood' },
            { type: 'block', x: 840, y: 430, w: 15, h: 60, material: 'wood' },
            { type: 'block', x: 820, y: 395, w: 80, h: 15, material: 'stone' },
            // Triangle top
            { type: 'block', x: 810, y: 375, w: 15, h: 40, material: 'wood' },
            { type: 'block', x: 830, y: 375, w: 15, h: 40, material: 'wood' },
            { type: 'block', x: 820, y: 350, w: 40, h: 10, material: 'wood' },
            // Pigs everywhere
            { type: 'pig', x: 670, y: 490, size: 'small' },
            { type: 'pig', x: 950, y: 490, size: 'small' },
            { type: 'pig', x: 820, y: 500, size: 'large' },
            { type: 'pig', x: 820, y: 430, size: 'medium' },
            { type: 'pig', x: 820, y: 375, size: 'small' },
        ]
    }
];

// Material properties
const materials = {
    wood: { color: '#C4893B', health: 80, mass: 2 },
    stone: { color: '#888888', health: 200, mass: 5 },
    ice: { color: '#ADD8E6', health: 40, mass: 1 },
};

// Pig sizes
const pigSizes = {
    small: { radius: 15, health: 60 },
    medium: { radius: 20, health: 100 },
    large: { radius: 25, health: 150 },
};

function loadLevel(levelNum) {
    const level = levels[levelNum - 1];
    world = new PhysicsWorld(canvas.width, canvas.height);
    birds = [];
    pigs = [];
    blocks = [];
    particles = [];
    trailPoints = [];
    settleTimer = 0;
    gameState = 'aiming';

    // Create birds
    for (let i = 0; i < level.birds; i++) {
        const bird = new Body(80 + i * 30, 505, 30, 30, {
            isCircle: true,
            radius: 15,
            mass: 5,
            restitution: 0.4,
            type: 'bird',
            health: 999,
            color: getBirdColor(i),
        });
        bird.isStatic = true;
        bird.launched = false;
        bird.birdIndex = i;
        birds.push(bird);
        world.addBody(bird);
    }

    // Set current bird
    currentBird = birds[0];
    if (currentBird) {
        currentBird.pos = slingshotPos.clone();
    }

    // Create structures
    for (const item of level.structures) {
        if (item.type === 'block') {
            const mat = materials[item.material];
            const block = new Body(item.x, item.y, item.w, item.h, {
                mass: mat.mass * (item.w * item.h / 1000),
                health: mat.health,
                type: 'block',
                color: mat.color,
                restitution: 0.2,
            });
            block.material = item.material;
            blocks.push(block);
            world.addBody(block);
        } else if (item.type === 'pig') {
            const size = pigSizes[item.size];
            const pig = new Body(item.x, item.y, size.radius * 2, size.radius * 2, {
                isCircle: true,
                radius: size.radius,
                mass: 3,
                health: size.health,
                type: 'pig',
                color: '#4CAF50',
                restitution: 0.3,
            });
            pig.pigSize = item.size;
            pigs.push(pig);
            world.addBody(pig);
        }
    }

    birdsLeftEl.textContent = level.birds;
    levelEl.textContent = levelNum;
    messageEl.classList.add('hidden');
    restartBtn.classList.add('hidden');
    nextLevelBtn.classList.add('hidden');
}

function getBirdColor(index) {
    const colors = ['#E53935', '#FF9800', '#FFEB3B', '#2196F3', '#9C27B0'];
    return colors[index % colors.length];
}

// Input handling
canvas.addEventListener('mousedown', (e) => {
    if (gameState !== 'aiming' || !currentBird) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const dx = mx - slingshotPos.x;
    const dy = my - slingshotPos.y;
    if (Math.sqrt(dx * dx + dy * dy) < 60) {
        isDragging = true;
        dragStart = new Vec2(mx, my);
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const rect = canvas.getBoundingClientRect();
    dragEnd = new Vec2(e.clientX - rect.left, e.clientY - rect.top);

    // Limit drag distance
    const diff = dragEnd.sub(slingshotPos);
    const dist = diff.length();
    const maxDrag = 100;
    if (dist > maxDrag) {
        dragEnd = slingshotPos.add(diff.normalize().scale(maxDrag));
    }

    currentBird.pos = dragEnd.clone();
});

canvas.addEventListener('mouseup', () => {
    if (!isDragging || !currentBird) return;
    isDragging = false;

    if (!dragEnd) return;

    const force = slingshotPos.sub(dragEnd).scale(18);

    if (force.length() < 50) {
        currentBird.pos = slingshotPos.clone();
        dragEnd = null;
        return;
    }

    currentBird.isStatic = false;
    currentBird.launched = true;
    currentBird.vel = force;
    gameState = 'flying';
    trailPoints = [];
    dragEnd = null;

    birdsLeftEl.textContent = birds.filter(b => !b.launched).length;
});

// Touch support
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    canvas.dispatchEvent(new MouseEvent('mouseup'));
});

// Particle system
function createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 300,
            vy: (Math.random() - 0.5) * 300 - 100,
            life: 1,
            decay: 1 + Math.random() * 2,
            size: 2 + Math.random() * 4,
            color,
        });
    }
}

function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 400 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) particles.splice(i, 1);
    }
}

// Drawing functions
function drawBackground() {
    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#4A90D9');
    grad.addColorStop(0.6, '#87CEEB');
    grad.addColorStop(1, '#B0E0E6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (const cloud of cloudPositions) {
        drawCloud(cloud.x, cloud.y, cloud.size);
    }

    // Hills in background
    ctx.fillStyle = '#5D8A3C';
    ctx.beginPath();
    ctx.moveTo(0, world.groundY);
    for (let x = 0; x <= canvas.width; x += 50) {
        ctx.lineTo(x, world.groundY - 15 - Math.sin(x * 0.01) * 20 - Math.sin(x * 0.005) * 15);
    }
    ctx.lineTo(canvas.width, world.groundY);
    ctx.closePath();
    ctx.fill();

    // Ground
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(0, world.groundY, canvas.width, canvas.height - world.groundY);

    // Ground detail
    ctx.fillStyle = '#388E3C';
    ctx.fillRect(0, world.groundY, canvas.width, 5);
}

function drawCloud(x, y, size) {
    ctx.beginPath();
    ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
    ctx.arc(x + size * 0.4, y - size * 0.2, size * 0.4, 0, Math.PI * 2);
    ctx.arc(x + size * 0.8, y, size * 0.45, 0, Math.PI * 2);
    ctx.arc(x + size * 0.4, y + size * 0.1, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlingshot() {
    const sx = slingshotPos.x;
    const sy = slingshotPos.y;

    // Back arm
    ctx.strokeStyle = '#5D4037';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(sx - 2, sy + 60);
    ctx.lineTo(sx - 15, sy - 5);
    ctx.stroke();

    // Rubber band (back)
    if (isDragging && currentBird) {
        ctx.strokeStyle = '#3E2723';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx - 15, sy - 5);
        ctx.lineTo(currentBird.pos.x, currentBird.pos.y);
        ctx.stroke();
    }

    // Front arm
    ctx.strokeStyle = '#6D4C41';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(sx + 2, sy + 60);
    ctx.lineTo(sx + 15, sy - 5);
    ctx.stroke();

    // Rubber band (front)
    if (isDragging && currentBird) {
        ctx.strokeStyle = '#3E2723';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx + 15, sy - 5);
        ctx.lineTo(currentBird.pos.x, currentBird.pos.y);
        ctx.stroke();
    }

    // Base
    ctx.fillStyle = '#4E342E';
    ctx.fillRect(sx - 12, sy + 50, 24, 15);
}

function drawBird(bird) {
    if (bird.destroyed) return;

    ctx.save();
    ctx.translate(bird.pos.x, bird.pos.y);
    ctx.rotate(bird.angle);

    // Body
    ctx.fillStyle = bird.color;
    ctx.beginPath();
    ctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
    ctx.fill();

    // Darker outline
    ctx.strokeStyle = darkenColor(bird.color, 0.3);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Belly
    ctx.fillStyle = lightenColor(bird.color, 0.3);
    ctx.beginPath();
    ctx.arc(0, 3, bird.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-5, -4, 5, 0, Math.PI * 2);
    ctx.arc(5, -4, 5, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-3, -4, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrows (angry!)
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(-3, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, -10);
    ctx.lineTo(3, -8);
    ctx.stroke();

    // Beak
    ctx.fillStyle = '#FF8F00';
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(bird.radius + 4, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawPig(pig) {
    if (pig.destroyed) return;

    ctx.save();
    ctx.translate(pig.pos.x, pig.pos.y);

    const healthPct = pig.health / pig.maxHealth;

    // Body
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    ctx.arc(0, 0, pig.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#388E3C';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Spots
    ctx.fillStyle = '#66BB6A';
    ctx.beginPath();
    ctx.arc(-pig.radius * 0.3, -pig.radius * 0.2, pig.radius * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Snout
    ctx.fillStyle = '#66BB6A';
    ctx.beginPath();
    ctx.ellipse(0, 3, pig.radius * 0.45, pig.radius * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#388E3C';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Nostrils
    ctx.fillStyle = '#2E7D32';
    ctx.beginPath();
    ctx.arc(-3, 4, 2, 0, Math.PI * 2);
    ctx.arc(3, 4, 2, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-pig.radius * 0.3, -pig.radius * 0.25, pig.radius * 0.25, 0, Math.PI * 2);
    ctx.arc(pig.radius * 0.3, -pig.radius * 0.25, pig.radius * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Pupils - look scared if damaged
    ctx.fillStyle = '#000';
    const pupilOffset = healthPct < 0.5 ? 0 : 1;
    ctx.beginPath();
    ctx.arc(-pig.radius * 0.3 + pupilOffset, -pig.radius * 0.25, pig.radius * 0.12, 0, Math.PI * 2);
    ctx.arc(pig.radius * 0.3 + pupilOffset, -pig.radius * 0.25, pig.radius * 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Expression based on health
    if (healthPct < 0.3) {
        // Dizzy eyes
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-pig.radius * 0.4, -pig.radius * 0.35);
        ctx.lineTo(-pig.radius * 0.2, -pig.radius * 0.15);
        ctx.moveTo(-pig.radius * 0.2, -pig.radius * 0.35);
        ctx.lineTo(-pig.radius * 0.4, -pig.radius * 0.15);
        ctx.stroke();
    }

    // Ears
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    ctx.ellipse(-pig.radius * 0.7, -pig.radius * 0.6, pig.radius * 0.2, pig.radius * 0.15, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(pig.radius * 0.7, -pig.radius * 0.6, pig.radius * 0.2, pig.radius * 0.15, 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawBlock(block) {
    if (block.destroyed) return;

    ctx.save();
    ctx.translate(block.pos.x, block.pos.y);
    ctx.rotate(block.angle);

    const healthPct = block.health / block.maxHealth;

    // Main block
    ctx.fillStyle = block.color;
    ctx.fillRect(-block.width / 2, -block.height / 2, block.width, block.height);

    // Border
    ctx.strokeStyle = darkenColor(block.color, 0.3);
    ctx.lineWidth = 2;
    ctx.strokeRect(-block.width / 2, -block.height / 2, block.width, block.height);

    // Damage cracks
    if (healthPct < 0.7) {
        ctx.strokeStyle = darkenColor(block.color, 0.5);
        ctx.lineWidth = 1;
        const cracks = healthPct < 0.3 ? 3 : 1;
        for (let i = 0; i < cracks; i++) {
            ctx.beginPath();
            const sx = (Math.random() - 0.5) * block.width;
            const sy = (Math.random() - 0.5) * block.height;
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + (Math.random() - 0.5) * 15, sy + (Math.random() - 0.5) * 15);
            ctx.lineTo(sx + (Math.random() - 0.5) * 10, sy + (Math.random() - 0.5) * 20);
            ctx.stroke();
        }
    }

    // Wood grain pattern
    if (block.material === 'wood') {
        ctx.strokeStyle = darkenColor(block.color, 0.15);
        ctx.lineWidth = 1;
        for (let i = -block.height / 2 + 8; i < block.height / 2; i += 8) {
            ctx.beginPath();
            ctx.moveTo(-block.width / 2 + 2, i);
            ctx.lineTo(block.width / 2 - 2, i);
            ctx.stroke();
        }
    }

    // Stone texture
    if (block.material === 'stone') {
        ctx.fillStyle = lightenColor(block.color, 0.1);
        for (let i = 0; i < 3; i++) {
            const rx = (Math.random() - 0.5) * block.width * 0.6;
            const ry = (Math.random() - 0.5) * block.height * 0.6;
            ctx.fillRect(rx, ry, 4, 4);
        }
    }

    ctx.restore();
}

function drawTrail() {
    if (trailPoints.length < 2) return;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(trailPoints[0].x, trailPoints[0].y);
    for (let i = 1; i < trailPoints.length; i++) {
        ctx.lineTo(trailPoints[i].x, trailPoints[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawAimLine() {
    if (!isDragging || !currentBird) return;

    const force = slingshotPos.sub(currentBird.pos).scale(18);
    const gravity = 450;
    const damping = 0.999;
    const dt = 0.02;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.setLineDash([4, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();

    let px = slingshotPos.x;
    let py = slingshotPos.y;
    let vx = force.x;
    let vy = force.y;

    ctx.moveTo(px, py);

    for (let i = 0; i < 60; i++) {
        vy += gravity * dt;
        vx *= damping;
        vy *= damping;
        px += vx * dt;
        py += vy * dt;

        if (py > world.groundY) break;
        if (i % 2 === 0) ctx.lineTo(px, py);
    }

    ctx.stroke();
    ctx.setLineDash([]);
}

function drawParticles() {
    for (const p of particles) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
}

function drawWaitingBirds() {
    for (const bird of birds) {
        if (!bird.launched && bird !== currentBird) {
            drawBird(bird);
        }
    }
}

// Color helpers
function darkenColor(hex, amount) {
    const num = parseInt(hex.slice(1), 16);
    let r = (num >> 16) & 0xFF;
    let g = (num >> 8) & 0xFF;
    let b = num & 0xFF;
    r = Math.max(0, Math.floor(r * (1 - amount)));
    g = Math.max(0, Math.floor(g * (1 - amount)));
    b = Math.max(0, Math.floor(b * (1 - amount)));
    return `rgb(${r},${g},${b})`;
}

function lightenColor(hex, amount) {
    const num = parseInt(hex.slice(1), 16);
    let r = (num >> 16) & 0xFF;
    let g = (num >> 8) & 0xFF;
    let b = num & 0xFF;
    r = Math.min(255, Math.floor(r + (255 - r) * amount));
    g = Math.min(255, Math.floor(g + (255 - g) * amount));
    b = Math.min(255, Math.floor(b + (255 - b) * amount));
    return `rgb(${r},${g},${b})`;
}

// Game logic
function checkGameState() {
    if (gameState === 'flying') {
        // Check if bird has stopped
        if (currentBird && currentBird.launched) {
            const speed = currentBird.vel.length();
            const isOnGround = currentBird.pos.y >= world.groundY - currentBird.radius - 5;
            const isOffScreen = currentBird.pos.x > canvas.width + 50;

            if ((speed < 15 && isOnGround) || isOffScreen) {
                settleTimer += 1 / 60;
                if (settleTimer > 1.0) {
                    nextBirdOrEnd();
                }
            } else {
                settleTimer = 0;
            }

            // Trail
            if (currentBird.launched && trailPoints.length < 200) {
                trailPoints.push(currentBird.pos.clone());
            }
        }
    }

    // Check destroyed pigs
    for (const pig of pigs) {
        if (pig.destroyed && !pig.scored) {
            pig.scored = true;
            score += pig.pigSize === 'large' ? 5000 : pig.pigSize === 'medium' ? 3000 : 1000;
            scoreEl.textContent = score;
            createParticles(pig.pos.x, pig.pos.y, '#4CAF50', 15);
            cameraShake = 5;
        }
    }

    // Check destroyed blocks
    for (const block of blocks) {
        if (block.destroyed && !block.scored) {
            block.scored = true;
            score += 100;
            scoreEl.textContent = score;
            createParticles(block.pos.x, block.pos.y, block.color, 8);
        }
    }
}

function nextBirdOrEnd() {
    settleTimer = 0;
    gameState = 'waiting';

    const alivePigs = pigs.filter(p => !p.destroyed);

    if (alivePigs.length === 0) {
        // Won!
        gameState = 'won';
        // Bonus for remaining birds
        const remaining = birds.filter(b => !b.launched);
        score += remaining.length * 10000;
        scoreEl.textContent = score;
        messageEl.textContent = 'Level Complete!';
        messageEl.classList.remove('hidden');
        if (currentLevel < maxLevel) {
            nextLevelBtn.classList.remove('hidden');
        } else {
            messageEl.textContent = 'You Win! All levels complete!';
            restartBtn.classList.remove('hidden');
        }
        return;
    }

    // Find next unlaunched bird
    const nextBird = birds.find(b => !b.launched);

    if (!nextBird) {
        // Wait for everything to settle
        setTimeout(() => {
            const stillAlive = pigs.filter(p => !p.destroyed);
            if (stillAlive.length > 0) {
                gameState = 'lost';
                messageEl.textContent = 'Level Failed!';
                messageEl.classList.remove('hidden');
                restartBtn.classList.remove('hidden');
            }
        }, 1500);
        return;
    }

    currentBird = nextBird;
    currentBird.pos = slingshotPos.clone();
    trailPoints = [];
    gameState = 'aiming';
}

// Button handlers
restartBtn.addEventListener('click', () => {
    score = 0;
    scoreEl.textContent = score;
    loadLevel(currentLevel);
});

nextLevelBtn.addEventListener('click', () => {
    currentLevel++;
    loadLevel(currentLevel);
});

// Main game loop
let lastTime = 0;
function gameLoop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.033);
    lastTime = timestamp;

    // Update clouds
    for (const cloud of cloudPositions) {
        cloud.x += cloud.speed * dt;
        if (cloud.x > canvas.width + 100) cloud.x = -100;
    }

    // Update physics
    if (gameState !== 'won' && gameState !== 'lost') {
        world.update(dt);
    }

    updateParticles(dt);
    checkGameState();

    // Camera shake
    if (cameraShake > 0) {
        cameraShake *= 0.9;
        if (cameraShake < 0.1) cameraShake = 0;
    }

    // Draw
    ctx.save();
    if (cameraShake > 0) {
        ctx.translate(
            (Math.random() - 0.5) * cameraShake * 2,
            (Math.random() - 0.5) * cameraShake * 2
        );
    }

    drawBackground();
    drawTrail();
    drawAimLine();

    // Draw slingshot back
    drawSlingshot();

    // Draw waiting birds
    drawWaitingBirds();

    // Draw blocks
    for (const block of blocks) {
        drawBlock(block);
    }

    // Draw pigs
    for (const pig of pigs) {
        drawPig(pig);
    }

    // Draw active birds
    for (const bird of birds) {
        if (bird.launched || bird === currentBird) {
            drawBird(bird);
        }
    }

    drawParticles();

    ctx.restore();

    requestAnimationFrame(gameLoop);
}

// Start
loadLevel(1);
requestAnimationFrame(gameLoop);
