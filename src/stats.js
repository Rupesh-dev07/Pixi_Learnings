import { UPDATE_PRIORITY } from "pixi.js";

// On-screen performance panel.
// It is an HTML element on top of the canvas, so it costs Pixi nothing:
// no extra draw calls, no texture uploads, and it never changes your numbers.
//
// Usage:
//   createStats(app);                                   // once, after app.init()
//   addStat("sparks active", () => sparks.length);      // from any effect file
//
// Press ` (the key left of 1) to show or hide it.

const custom = [];
let drawCalls = 0;

export function addStat(label, getter) {
    custom.push({ label, getter });
}

export function createStats(app) {
    const el = document.createElement("div");
    Object.assign(el.style, {
        position: "fixed",
        top: "8px",
        left: "8px",
        padding: "8px 10px",
        background: "rgba(0, 0, 0, 0.7)",
        color: "#e7e9f2",
        font: "12px/1.45 Consolas, monospace",
        whiteSpace: "pre",
        borderRadius: "6px",
        pointerEvents: "none",
        zIndex: 9999,
    });
    document.body.appendChild(el);

    window.addEventListener("keydown", (e) => {
        if (e.code === "Backquote") el.style.display = el.style.display === "none" ? "" : "none";
    });

    const canCountDraws = hookDrawCalls(app.renderer);

    let elapsed = 0;
    let frames = 0;
    let worstMs = 0;
    let peakDraws = 0;

    // HIGH priority runs before Pixi renders this frame, so `drawCalls`
    // still holds the count from the frame that was just drawn.
    app.ticker.add((ticker) => {
        peakDraws = Math.max(peakDraws, drawCalls);
        const lastDraws = drawCalls;
        drawCalls = 0;

        elapsed += ticker.deltaMS;
        frames++;
        worstMs = Math.max(worstMs, ticker.deltaMS);

        // Refresh the text 4 times a second, not every frame.
        if (elapsed < 250) return;

        const fps = (frames * 1000) / elapsed;
        const scene = { total: 0, visible: 0 };
        countObjects(app.stage, true, scene);

        const r = app.renderer;
        const heap = performance.memory ? `${(performance.memory.usedJSHeapSize / 1048576).toFixed(1)} MB` : "n/a";
        const textures = r.texture?.managedTextures?.length;

        const lines = [
            `FPS        ${colorFps(fps)}`,
            `worst      ${worstMs.toFixed(1)} ms`,
            `draw calls ${canCountDraws ? `${lastDraws}  (peak ${peakDraws})` : "n/a"}`,
            `objects    ${scene.visible} visible / ${scene.total}`,
            `textures   ${textures ?? "n/a"}`,
            `heap       ${heap}`,
            `renderer   ${r.name ?? "?"}  res ${r.resolution}  ${app.screen.width}x${app.screen.height}`,
        ];

        if (custom.length) {
            lines.push("──────────────────────");
            for (const s of custom) lines.push(`${s.label.padEnd(10)} ${s.getter()}`);
        }

        el.innerHTML = lines.join("\n");

        elapsed = 0;
        frames = 0;
        worstMs = 0;
        peakDraws = 0;
    }, null, UPDATE_PRIORITY.HIGH);
}

// Wraps the WebGL draw functions so every real draw call is counted.
// Returns false on WebGPU, where there is no `gl` to wrap.
function hookDrawCalls(renderer) {
    const gl = renderer.gl;
    if (!gl) return false;

    for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
        const original = gl[name];
        if (typeof original !== "function") continue;
        gl[name] = function (...args) {
            drawCalls++;
            return original.apply(this, args);
        };
    }
    return true;
}

// Counts every display object under `node`, and how many are actually visible
// (an object is hidden if it or any parent has visible = false).
function countObjects(node, parentVisible, out) {
    const visible = parentVisible && node.visible;
    out.total++;
    if (visible) out.visible++;
    for (const child of node.children) countObjects(child, visible, out);
}

function colorFps(fps) {
    const color = fps >= 55 ? "#4ade80" : fps >= 30 ? "#facc15" : "#f87171";
    return `<span style="color:${color}">${fps.toFixed(0)}</span>`;
}
