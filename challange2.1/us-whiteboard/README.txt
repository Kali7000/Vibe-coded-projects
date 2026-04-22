# "Us" - Real-time Shared Whiteboard
### Vibe Coding Challenge #2

**Student Name:** Vishal Wagh
**Class:** CS290/CSCI490

## Project Description
"Us" is a real-time multiplayer drawing application designed for couples. It functions as a **Collaborative Visual Editor**, allowing multiple users to draw on the same canvas simultaneously with low latency.




## Persona Pattern Used
This project was generated using the **Persona Pattern**.
**Role:** Expert Full-Stack Developer & UX Designer specializing in WebSocket systems.
**Prompt Used:**
> "You are an expert full-stack developer and UX designer who specializes in real-time collaborative apps and low-latency WebSocket systems. You think like an architect-first engineer: you propose simple, robust server-authoritative designs that are easy to implement quickly yet safe from race conditions. You explain tradeoffs, list concrete APIs and wire formats, and produce runnable starter code. You also generate a minimal but attractive GUI mockup and tests demonstrating 2+ simultaneous clients. Speak clearly and give actionable instructions; include dev/run steps, required dependencies, and a short test script the grader can run. 
your Task is to Build a Shared Whiteboard for new couples -a lightweight, private, intimate drawing app where two or more partners can draw together in real time. Focus on warmth, presence, and low friction (easy room creation, presence indicator, simple tools). The app must have a server component that hosts the canonical state and must support at least two simultaneous client connections. Provide a minimal working prototype that is easy to run locally."




## Architecture
* **Server:** Node.js + Express + `ws` library.
    * Maintains the "Canonical State" (History of all strokes).
    * Handles "Broadcasting" to keep clients in sync.
* **Client:** Vanilla HTML5 Canvas + JavaScript.
    * Uses "Optimistic UI" for immediate local drawing.
    * Sends normalized coordinates (0.0 - 1.0) to support different screen sizes.






## How to Run
1.  **Install Dependencies:**
    ```bash
    npm install
    ```
2.  **Start the Server:**
    ```bash
    node server.js
    ```
3.  **Connect Clients:**
    * Open your browser to `http://localhost:3000`
    * Open a **second tab** (or Incognito window) to the same URL.
    * Join with different nicknames.

## Key Features (Stretch Goals)
* **Server-Authoritative History:** If you refresh the page, the drawing is preserved because the state lives on the server.
* **Synchronization (Undo):** If User A clicks "Undo", the server updates the state and propagates the change to User B instantly.
* **Presence:** Real-time cursors show where the partner is pointing.