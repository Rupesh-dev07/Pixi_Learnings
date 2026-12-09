import { Container, Particle, Sprite } from "pixi.js";
const coins = [];
const coinPull = [];
const gravity = 2000;
let texture, app, spawnTimer = 0, fContainer;
const rate = 40;
export function createFountain(t, a) {
    texture = t;
    app = a;
    fContainer = new Container();
    app.stage.addChild(fContainer);
    for (let index = 0; index < 50; index++) {
        const coin = makeCoins();
        fContainer.addChild(coin.coin);
        coinPull.push(coin);
    }
}

function grabFromPool() {
    if (coinPull.length == 0) {
        const newCoin = makeCoins();
        fContainer.addChild(newCoin.coin)
        return newCoin;
    }
    return coinPull.pop();
}

function insertInPool(p) {
    p.coin.visible = false;
    coinPull.push(p);
}

function makeCoins() {
    const coin = new Sprite(texture);
    coin.position.set(app.screen.width / 2, app.screen.height / 2);
    coin.anchor.set(0.5)
    coin.scale.set(0.10);
    coin.visible = false;
    const p = { coin, vx: randomNum(-300, 300), vy: randomNum(-1100, -700), rotationSpeed: randomNum(-3, 3), age: 0, life: 2 }
    return p;
}

function randomNum(min, max) {
    return (Math.random() * (max - min) + min);
}

function reset(p) {
    p.vx = randomNum(-300, 300);
    p.vy = randomNum(-1100, -700);
    p.rotationSpeed = randomNum(-10, 10)
    p.age = 0;
    p.coin.rotation = 0;
    p.flip = randomNum(0, Math.PI * 2);   // random start, so coins aren't in sync
    p.flipSpeed = randomNum(6, 12);       // radians per second
    p.coin.position.set(app.screen.width / 2, app.screen.height / 2);
    p.coin.visible = true;
}

export function founTainUpdate(dt) {
    spawnTimer += dt;
    while (spawnTimer > 1 / rate) {
        spawnTimer -= 1 / rate;
        let p = grabFromPool();
        reset(p);
        coins.push(p);
    }
    for (let i = coins.length - 1; i >= 0; i--) {
        const p = coins[i];
        p.vy += gravity * dt
        p.coin.x += p.vx * dt
        p.coin.y += p.vy * dt
        p.coin.rotation += p.rotationSpeed * dt
        p.age += dt;
        p.flip += p.flipSpeed * dt;
        p.coin.scale.x = 0.10 * Math.cos(p.flip);
        if (p.age > p.life || p.coin.y > app.screen.height + 100) {
            insertInPool(p);
            coins.splice(i, 1);
        }
    };

    // console.log("coins", coins.length);

}