const WebSocket = require('ws');

// Configuration
const PORT = 3000;
const WS_URL = `ws://localhost:${PORT}?room=test-room`;

function createClient(id) {
    return new Promise((resolve) => {
        const ws = new WebSocket(WS_URL);
        ws.on('open', () => {
            console.log(`[Client ${id}] Connected`);
            resolve(ws);
        });
    });
}

(async () => {
    console.log("Starting Load Test...");

    // 1. Connect Client A and Client B
    const clientA = await createClient('A');
    const clientB = await createClient('B');

    // 2. Setup Listener on Client B to receive A's drawing
    const drawPromise = new Promise((resolve) => {
        clientB.on('message', (data) => {
            const msg = JSON.parse(data);
            if (msg.type === 'DRAW') {
                console.log(`[Client B] Received DRAW from Server:`, msg);
                resolve();
            }
        });
    });

    // 3. Client A draws a line
    const payload = JSON.stringify({
        type: 'DRAW',
        x0: 0.1, y0: 0.1, x1: 0.2, y1: 0.2,
        color: '#000000'
    });
    console.log(`[Client A] Sending DRAW...`);
    clientA.send(payload);

    // 4. Wait for B to receive it
    await drawPromise;

    console.log("SUCCESS: Real-time broadcast functional.");
    clientA.close();
    clientB.close();
    process.exit(0);
})();