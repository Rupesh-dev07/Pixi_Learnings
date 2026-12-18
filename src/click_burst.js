import { Container, Graphics, Sprite } from "pixi.js";
import { randomNum } from "./utils";
let sparkTexture, bContainer, sparks = [], N = 30;
export function createBurst(app) {
    bContainer = new Container();
    app.stage.addChild(bContainer);
    const g = new Graphics().roundRect(0, 0, 10, 6, 3).fill(0xffffff);
    sparkTexture = app.renderer.generateTexture(g);
    g.destroy();
}

export function createStageClickable(app) {
    app.stage.eventMode = "static";
    app.stage.hitArea = app.screen;
    app.stage.on("pointerdown", (e) => {
        console.log("------", e);
        spawnBurst(e.global.x, e.global.y);
    })
}

function spawnBurst(x, y) {
    console.log("------", x, y);
    for (let index = 0; index < N; index++) {
        let angle = (index / N) * Math.PI * 2;
        let speed = randomNum(300, 700);
        const COLORS = [0xfff3b0, 0xffd27a, 0xffa640, 0xff7a2e];
        const sprite = new Sprite(sparkTexture);
        sprite.anchor.set(0.5);
        sprite.position.set(x, y);
        sprite.rotation = angle;
        sprite.tint = COLORS[Math.floor(Math.random() * COLORS.length)];
        sparks.push({ sprite, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: randomNum(0.3, 0.6), })
        bContainer.addChild(sprite);
    }
}

export function updateBurst(dt) {
    const drag = Math.pow(0.02, dt);
    for (let index = sparks.length - 1; index >= 0; index--) {
        const element = sparks[index];
        element.age += dt;
        element.vx *= drag;
        element.vy *= drag;
        const t = element.age / element.life;
        element.sprite.x += element.vx * dt;
        element.sprite.y += element.vy * dt;
        element.sprite.alpha = 1 - t;
        if (t >= 1) {
            element.sprite.destroy();
            sparks.splice(index, 1);
        }
        console.log(sparks.length, bContainer.children.length);
    }
}

