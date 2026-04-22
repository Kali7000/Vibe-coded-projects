# "Us" - Real-time Shared Whiteboard
### Vibe Coding Challenge #2

**Student Name:** Vishal Wagh
**Class:** CS290/CSCI490

## Project Description
"Us" is a real-time multiplayer drawing application designed for couples and close collaboration. It functions as a **Collaborative Visual Editor**, allowing multiple users to draw on the same canvas simultaneously with low latency. The application focuses on a "cozy" user experience, utilizing soft aesthetics, rounded UI elements, and a floating tool tray to create a welcoming environment.

## Persona Pattern Used
This project was generated using the **Persona Pattern**.
**Role:** Expert Full-Stack Developer & UX Designer specializing in WebSocket systems.
**Prompt Used:**
> "You are an expert full-stack developer and UX designer who specializes in real-time collaborative apps and low-latency WebSocket systems. You think like an architect-first engineer: you propose simple, robust server-authoritative designs that are easy to implement quickly yet safe from race conditions. You explain tradeoffs, list concrete APIs and wire formats, and produce runnable starter code. You also generate a minimal but attractive GUI mockup and tests demonstrating 2+ simultaneous clients. Speak clearly and give actionable instructions; include dev/run steps, required dependencies, and a short test script the grader can run.
>
> Your Task is to Build a Shared Whiteboard for new couples - a lightweight, private, intimate drawing app where two or more partners can draw together in real time. Focus on warmth, presence, and low friction (easy room creation, presence indicator, simple tools). The app must have a server component that hosts the canonical state and must support at least two simultaneous client connections. Provide a minimal working prototype that is easy to run locally."

## Architecture
* **Server:** Node.js + Express + `ws` library.
    * Maintains the **"Canonical State"** (History of all strokes).
    * Handles **Broadcasting** to keep clients in sync.
    * Manages room logic and user presence.
* **Client:** Vanilla HTML5 Canvas + JavaScript.
    * Uses **"Optimistic UI"** for immediate local drawing (zero-latency feel).
    * Sends **Normalized Coordinates** (0.0 - 1.0) so drawings look correct across different screen sizes (mobile vs. desktop).
    * Implements a **Floating Toolbar** for tool selection.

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
    * Enter a nickname in the welcome modal.
    * Open a **second tab** (or Incognito window) to the same URL to simulate a partner.
    * Join with a different nickname and watch the cursors interact.

## Key Features & Stretch Goals
* **Server-Authoritative History:** If you refresh the page or join late, the server replays the full drawing history so the state is never lost.
* **Synchronization (Undo):** If User A clicks "Undo", the server modifies the master history and propagates the change to User B instantly.
* **Real-time Presence:** Partners see each other's cursors moving in real-time, labeled with nicknames and color-coded.
* **Advanced Tooling:**
    * **Brush Sizes:** Select between Thin, Bold, and Marker weights.
    * **Expanded Palette:** Curated "cozy" colors plus a **Native Color Picker** (Rainbow wheel) for infinite custom colors.
* **Cozy UI/UX:** Features a "Warm Paper" background, soft rounded buttons, and a welcome modal to set identity before joining.