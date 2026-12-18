import { Application, Assets, Container } from "pixi.js";
import { DESIGN } from "./config.js";
import { createFountain, founTainUpdate } from "./coin_fountain.js";
import { createBurst, createStageClickable, updateBurst } from "./click_burst.js";
import { createStats } from "./stats.js";
import { additiveFire, updateFire } from "./additive_fire.js";

async function boot() {
  await Assets.init({ basePath: "assets/" });
  await Assets.load("coin.png");
  const app = new Application();

  await app.init({
    background: "#000000",
    // resizeTo: window,
    width: 1920,
    height: 1080,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio, 2),
  });

  document.getElementById("game").appendChild(app.canvas);

  // Lets the PixiJS DevTools browser extension find the app.
  globalThis.__PIXI_APP__ = app;

  // FPS, draw calls, objects, memory. Press ` to show/hide.
  createStats(app);

  // Everything goes in here, laid out in DESIGN space (1920x1080).
  const root = new Container();
  app.stage.addChild(root);

  // createFountain(Assets.get("coin.png"), app);
  createBurst(app);
  createStageClickable(app)
  additiveFire(app);
  // Scale root to fit the window and keep it centered.
  const resize = () => {
    const scale = Math.min(window.innerWidth / DESIGN.width, window.innerHeight / DESIGN.height);
    root.scale.set(scale);
    root.position.set(
      (window.innerWidth - DESIGN.width * scale) / 2,
      (window.innerHeight - DESIGN.height * scale) / 2
    );
  };
  window.addEventListener("resize", resize);
  resize();

  app.ticker.add((ticker) => {
    const dt = ticker.deltaMS / 1000;
    // founTainUpdate(dt);
    updateBurst(dt);
    updateFire(dt)
  });
}

boot();
