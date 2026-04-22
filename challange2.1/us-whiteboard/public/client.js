// --- CONFIGURATION ---
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let width = window.innerWidth;
let height = window.innerHeight;

// --- STATE ---
let ws;
let isDrawing = false;
let myColor = '#4a4a4a';
let myName = 'Anon';
let currentStroke = []; // Array of points for the current line
let partnerCursors = {}; // Map of ID -> DOM Element

// --- INITIALIZATION ---
canvas.width = width;
canvas.height = height;

// Resize Handler
window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    // Note: In a production app, we would request a history redraw here
});

// UI Event Listeners
document.getElementById('join-btn').addEventListener('click', joinRoom);
document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        myColor = e.target.getAttribute('data-color');
    });
});
document.getElementById('undo-btn').addEventListener('click', () => send({ type: 'UNDO' }));
document.getElementById('clear-btn').addEventListener('click', () => send({ type: 'CLEAR' }));
document.getElementById('save-btn').addEventListener('click', saveSnapshot);

function joinRoom() {
    const nameInput = document.getElementById('nickname');
    if (!nameInput.value.trim()) return;
    myName = nameInput.value;

    document.getElementById('login-overlay').style.display = 'none';
    connectWebSocket();
}

function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    ws = new WebSocket(`${protocol}://${window.location.host}`);

    ws.onopen = () => {
        send({ type: 'JOIN', name: myName, color: myColor });
    };

    ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);

        switch (msg.type) {
            case 'HISTORY_SYNC':
                // Full redraw from server truth
                redrawCanvas(msg.history);
                break;
            case 'DRAW_POINT':
                // Real-time update from partner
                drawLine(msg.x0, msg.y0, msg.x1, msg.y1, msg.color);
                break;
            case 'PRESENCE_UPDATE':
                updatePresenceUI(msg.users);
                break;
            case 'CURSOR':
                updateCursor(msg.userId, msg.name, msg.color, msg.x, msg.y);
                break;
        }
    };
}

function send(data) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
    }
}

// --- DRAWING LOGIC ---
// We normalize coordinates (0 to 1) so it works across different screen sizes

function getCoords(e) {
    const rect = canvas.getBoundingClientRect();
    let cx, cy;
    if (e.touches) {
        cx = e.touches[0].clientX;
        cy = e.touches[0].clientY;
    } else {
        cx = e.clientX;
        cy = e.clientY;
    }
    return {
        x: (cx - rect.left) / width, // Normalized X
        y: (cy - rect.top) / height, // Normalized Y
        rawX: cx,
        rawY: cy
    };
}

function startDraw(e) {
    isDrawing = true;
    const { x, y } = getCoords(e);
    currentStroke = [{ x, y }];
}

function moveDraw(e) {
    // 1. Send Cursor Position (always)
    const { x, y, rawX, rawY } = getCoords(e);
    send({ type: 'CURSOR', x, y });

    if (!isDrawing) return;
    e.preventDefault(); // Stop scroll on mobile

    // 2. Draw Locally
    const lastPoint = currentStroke[currentStroke.length - 1];
    drawLine(lastPoint.x, lastPoint.y, x, y, myColor);

    // 3. Broadcast Point (Real-time)
    send({
        type: 'DRAW_POINT',
        x0: lastPoint.x, y0: lastPoint.y,
        x1: x, y1: y,
        color: myColor
    });

    // 4. Store locally for bundling
    currentStroke.push({ x, y });
}

function endDraw() {
    if (!isDrawing) return;
    isDrawing = false;

    // Send the full stroke to server to commit to history
    if (currentStroke.length > 1) {
        send({
            type: 'FINISH_STROKE',
            stroke: {
                points: currentStroke,
                color: myColor,
                width: 3
            }
        });
    }
    currentStroke = [];
}

canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', moveDraw);
window.addEventListener('mouseup', endDraw);

canvas.addEventListener('touchstart', startDraw);
canvas.addEventListener('touchmove', moveDraw);
window.addEventListener('touchend', endDraw);

// --- RENDERING HELPERS ---

function drawLine(x0, y0, x1, y1, color) {
    ctx.beginPath();
    ctx.moveTo(x0 * width, y0 * height);
    ctx.lineTo(x1 * width, y1 * height);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
}

function redrawCanvas(history) {
    ctx.clearRect(0, 0, width, height);
    history.forEach(stroke => {
        ctx.beginPath();
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width || 3;
        ctx.lineCap = 'round';
        
        if (stroke.points && stroke.points.length > 0) {
            ctx.moveTo(stroke.points[0].x * width, stroke.points[0].y * height);
            for (let i = 1; i < stroke.points.length; i++) {
                ctx.lineTo(stroke.points[i].x * width, stroke.points[i].y * height);
            }
        }
        ctx.stroke();
    });
}

// --- UI HELPERS ---

function updatePresenceUI(users) {
    const list = document.getElementById('presence-list');
    list.innerHTML = '';
    users.forEach(u => {
        const div = document.createElement('div');
        div.className = 'user-avatar';
        div.textContent = u.name;
        div.style.backgroundColor = u.color;
        list.appendChild(div);
    });
}

function updateCursor(id, name, color, x, y) {
    if (!partnerCursors[id]) {
        const el = document.createElement('div');
        el.className = 'partner-cursor';
        el.innerHTML = `<div class="partner-label">${name}</div>`;
        el.style.backgroundColor = color;
        document.body.appendChild(el);
        partnerCursors[id] = el;
    }
    const el = partnerCursors[id];
    el.style.transform = `translate(${x * width}px, ${y * height}px)`;
}

function saveSnapshot() {
    const link = document.createElement('a');
    link.download = `Us-Snapshot-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
}