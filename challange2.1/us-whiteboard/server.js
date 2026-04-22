/* server.js */
const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

/**
 * ROOM STATE MANAGEMENT
 * rooms = Map<roomId, RoomObject>
 * RoomObject = {
 * clients: Set<WebSocket>,
 * history: Array<Stroke>,    // The "Source of Truth" for the canvas
 * users: Map<WebSocket, UserMetadata>
 * }
 * Stroke = { id, userId, color, size, points: [{x, y}, ...] }
 */
const rooms = new Map();

wss.on('connection', (ws, req) => {
    // 1. Parse Room & User Identity
    const urlParams = new URLSearchParams(req.url.split('?')[1]);
    const roomId = urlParams.get('room') || 'default';
    const userId = uuidv4();
    
    // 2. Initialize Room
    if (!rooms.has(roomId)) {
        rooms.set(roomId, { clients: new Set(), history: [], users: new Map() });
    }
    const room = rooms.get(roomId);
    
    // 3. Join Logic
    room.clients.add(ws);
    // Initialize default user data (will be updated by JOIN event)
    room.users.set(ws, { id: userId, name: 'Anonymous', color: '#000' });
    
    console.log(`[Connect] User ${userId} joined room ${roomId}`);

    // 4. Send Initial State (History + Presence)
    const historyMsg = { type: 'HISTORY_SYNC', history: room.history };
    ws.send(JSON.stringify(historyMsg));
    broadcastPresence(room);

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            
            switch (data.type) {
                case 'JOIN':
                    // User sets their nickname/color
                    const user = room.users.get(ws);
                    user.name = data.name || user.name;
                    user.color = data.color || user.color;
                    broadcastPresence(room);
                    break;

                case 'DRAW_POINT':
                    // Real-time relay: Don't save to history yet, just show others
                    // This creates the <1s latency feel
                    broadcast(room, { ...data, userId }, ws);
                    break;

                case 'FINISH_STROKE':
                    // Commit the full stroke to history for persistence/undo
                    // data.stroke = { points: [], color, size, type: 'line' }
                    const newStroke = { ...data.stroke, id: uuidv4(), userId };
                    room.history.push(newStroke);
                    break;

                case 'UNDO':
                    // Remove the LAST stroke belonging to THIS user
                    // Loop backwards through history
                    let indexToRemove = -1;
                    for (let i = room.history.length - 1; i >= 0; i--) {
                        if (room.history[i].userId === userId) {
                            indexToRemove = i;
                            break;
                        }
                    }
                    if (indexToRemove !== -1) {
                        room.history.splice(indexToRemove, 1);
                        // Broadcast FULL history refresh to ensure consistency
                        // (Simpler and safer than sending "delete X" commands)
                        broadcast(room, { type: 'HISTORY_SYNC', history: room.history });
                    }
                    break;

                case 'CLEAR':
                    room.history = [];
                    broadcast(room, { type: 'HISTORY_SYNC', history: [] });
                    break;

                case 'CURSOR':
                    // Ephemeral cursor position
                    broadcast(room, { ...data, userId }, ws);
                    break;
            }
        } catch (e) {
            console.error('Message error:', e);
        }
    });

    ws.on('close', () => {
        room.clients.delete(ws);
        room.users.delete(ws);
        broadcastPresence(room);
        
        if (room.clients.size === 0) {
            console.log(`[Empty] Room ${roomId} cleaned up.`);
            // Optional: rooms.delete(roomId) to free memory
        }
    });
});

// Helper: Send message to everyone EXCEPT sender (unless sender is null, then ALL)
function broadcast(room, data, senderWs = null) {
    const msg = JSON.stringify(data);
    for (const client of room.clients) {
        if (client !== senderWs && client.readyState === 1) {
            client.send(msg);
        }
    }
}

// Helper: Send list of active users to everyone
function broadcastPresence(room) {
    const userList = Array.from(room.users.values());
    const msg = JSON.stringify({ type: 'PRESENCE_UPDATE', users: userList });
    for (const client of room.clients) {
        if (client.readyState === 1) client.send(msg);
    }
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));