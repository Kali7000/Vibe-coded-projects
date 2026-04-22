/* client.js */
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width, height;
let ws;
let isConnected = false;

// USER STATE
let myName = 'Anon';
let myColor = '#2c3e50';
let mySize = 2; // Default line width
let isDrawing = false;
let currentPath = []; 
let lastX = 0, lastY = 0;

// PARTNER STATE
const partners = {}; // { userId: { element, color } }

// --- INIT ---
function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    // Note: A real app would redraw history here
}
window.addEventListener('resize', resize);
resize();

// --- UI HANDLERS ---
document.getElementById('join-btn').addEventListener('click', () => {
    const input = document.getElementById('nickname-input');
    if (!input.value.trim()) return;
    myName = input.value.trim();
    document.getElementById('welcome-modal').style.display = 'none';
    connect();
});

// Color Picker
document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        if(btn.classList.contains('rainbow')) return; // Handle native separately
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        myColor = btn.getAttribute('data-color');
    });
});

// Native Picker
document.getElementById('native-picker').addEventListener('input', (e) => {
    myColor = e.target.value;
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
    e.target.parentElement.classList.add('active');
});

// Size Picker
document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        mySize = parseInt(e.currentTarget.getAttribute('data-size'));
    });
});

// Actions
document.getElementById('undo-btn').addEventListener('click', () => send({ type: 'UNDO' }));
document.getElementById('clear-btn').addEventListener('click', () => send({ type: 'CLEAR' }));
document.getElementById('save-btn').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `Us-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
});

// --- DRAWING LOGIC ---
canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', moveDraw);
window.addEventListener('mouseup', endDraw);
canvas.addEventListener('touchstart', (e) => startDraw(e.touches[0]));
canvas.addEventListener('touchmove', (e) => { e.preventDefault(); moveDraw(e.touches[0]); });
window.addEventListener('touchend', endDraw);

function startDraw(e) {
    if (!isConnected) return;
    isDrawing = true;
    currentPath = [];
    lastX = e.clientX;
    lastY = e.clientY;
    // Add first point
    currentPath.push({ x: lastX / width, y: lastY / height });
}

function moveDraw(e) {
    // Send Cursor Update
    send({ type: 'CURSOR', x: e.clientX / width, y: e.clientY / height });

    if (!isDrawing) return;

    const x = e.clientX;
    const y = e.clientY;

    // Draw Locally
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.strokeStyle = myColor;
    ctx.lineWidth = mySize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Broadcast Segment
    send({
        type: 'DRAW_POINT',
        x0: lastX / width, y0: lastY / height,
        x1: x / width, y1: y / height,
        color: myColor,
        width: mySize
    });

    lastX = x;
    lastY = y;
    currentPath.push({ x: x / width, y: y / height });
}

function endDraw() {
    if (!isDrawing) return;
    isDrawing = false;
    
    // Send Full Stroke for History
    if (currentPath.length > 1) {
        send({
            type: 'FINISH_STROKE',
            stroke: {
                points: currentPath,
                color: myColor,
                width: mySize
            }
        });
    }
}

// --- WEBSOCKET LOGIC ---
function connect() {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    ws = new WebSocket(`${protocol}://${window.location.host}`);
    
    ws.onopen = () => {
        isConnected = true;
        send({ type: 'JOIN', name: myName, color: myColor });
    };

    ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);

        switch (msg.type) {
            case 'HISTORY_SYNC':
                redrawBoard(msg.history);
                break;
            case 'DRAW_POINT':
                drawRemoteLine(msg);
                break;
            case 'PRESENCE':
                updatePresenceUI(msg.users);
                break;
            case 'CURSOR':
                updateCursor(msg);
                break;
        }
    };
}

function send(data) {
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}

function drawRemoteLine(data) {
    ctx.beginPath();
    ctx.moveTo(data.x0 * width, data.y0 * height);
    ctx.lineTo(data.x1 * width, data.y1 * height);
    ctx.strokeStyle = data.color;
    ctx.lineWidth = data.width || 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
}

function redrawBoard(history) {
    ctx.clearRect(0, 0, width, height);
    history.forEach(stroke => {
        ctx.beginPath();
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width || 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        if (stroke.points && stroke.points.length > 0) {
            ctx.moveTo(stroke.points[0].x * width, stroke.points[0].y * height);
            for (let i = 1; i < stroke.points.length; i++) {
                ctx.lineTo(stroke.points[i].x * width, stroke.points[i].y * height);
            }
        }
        ctx.stroke();
    });
}

function updatePresenceUI(users) {
    const container = document.getElementById('presence-bar');
    container.innerHTML = '';
    users.forEach(u => {
        const el = document.createElement('div');
        el.className = 'user-pill';
        el.innerText = u.name;
        el.style.borderLeft = `4px solid ${u.color}`;
        container.appendChild(el);
    });
}

function updateCursor(data) {
    if (!partners[data.userId]) {
        const el = document.createElement('div');
        el.className = 'partner-cursor';
        el.innerHTML = `<div class="cursor-name">${data.name || 'Anon'}</div><div class="cursor-dot"></div>`;
        document.body.appendChild(el);
        partners[data.userId] = el;
    }
    const el = partners[data.userId];
    const dot = el.querySelector('.cursor-dot');
    dot.style.backgroundColor = data.color || '#000'; // Tint the cursor
    
    el.style.transform = `translate(${data.x * width}px, ${data.y * height}px)`;
}