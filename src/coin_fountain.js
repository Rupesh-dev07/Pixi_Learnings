import { Container, Particle, Sprite } from "pixi.js";
const coins = [];
const gravity = 9.8
export function createFountain(texture, app) {
    const fContainer = new Container();
    app.stage.addChild(fContainer);
    const coin = new Sprite(texture);
    console.log("app.canvas", app.canvas);

    coin.position.set(app.screen.width / 2, app.screen.height / 2);
    coin.anchor.set(0.5)
    coin.scale.set(0.15);
    fContainer.addChild(coin);
    const p = { coin, vx: 0, vy: 0, rotationSpeed: 0, age: 0, life: 2 }
    coins.push(p);


}

export function founTainUpdate(dt) {

}