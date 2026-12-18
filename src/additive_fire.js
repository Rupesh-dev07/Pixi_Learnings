import { Container, Graphics, RenderTexture, Sprite } from "pixi.js";
import { randomNum } from "./utils";
let fireTexture, R = 64, steps = 64, a = 0.035, fireContainer, firePool = [], spawnTime = 0, rate = 120;
export function additiveFire(app) {
    fireContainer = new Container();
    app.stage.addChild(fireContainer)
    fireContainer.blendMode = "add"
    fireTexture = RenderTexture.create({ width: 128, height: 128, antialias: true });

    const g = new Graphics();
    for (let index = 0; index < steps; index++) {
        const radius = R * (1 - index / steps);
        g.circle(R, R, radius).fill({ color: 0xffffff, alpha: a })
    }

    app.renderer.render({ container: g, target: fireTexture });
    g.destroy();
    makeFirePool();
}


function makeFirePool() {
    for (let index = 0; index < 160; index++) {
        const fireSprite = new Sprite(fireTexture);
        fireSprite.anchor.set(0.5);
        fireSprite.position.set(960, 540);
        fireSprite.visible = false;
        fireContainer.addChild(fireSprite);
        firePool.push({ fireSprite, vx: 960 + (randomNum(-20, 20)), vy: 800, age: 0, life: randomNum(1.8, 2.5) });
    }
}


export function updateFire(dt) {
    spawnTime += dt;
    while (spawnTime > 1 / rate) {
        for (let index = 0; index < firePool.length; index++) {
            const element = firePool[index];
            reset(element);
            firePool.push(element);
        }
    }
    for (let index = 0; index < firePool.length; index++) {
        const element = firePool[index];
        const t = element.age / element.life;

    }
}

function reset(p) {
    p.sprite.position.set(960 + randomNum(-20, 20));
    p.sprite.visible = true;
    p.age = 0;
    p.life = randomNum(0.8, 1.5);
    p.vx = randomNum(-30, 30);
    p.vy = randomNum(-200, -120);
    return p;
}