// Scene anchors use the same 960 × 600 canvas coordinates for art and input.
export const sceneSize = {width: 960, height: 600};
export const yard = {
  rocket: {x: 400, y: 450, scale: .87},
  roof: [705, 216],
  window: [694, 272],
  mailbox: [100, 465],
  toolbox: [175, 490],
  cats: {garden: [765, 534], following: [300, 535]},
  fins: [[126, 431], [224, 487]]
};

export const crossingLayout = {
  center: 477,
  farSide: 307,
  nearSide: 557,
  roadTop: 324,
  roadBottom: 519,
  coil: [477, 302]
};

const engineMount = {x: 169, y: 11, scaleX: .65, scaleY: .87};
export const workshopLayout = {
  engineMount,
  slots: [290, 470, 650].map(x => [
    engineMount.x + x * engineMount.scaleX,
    engineMount.y + 341 * engineMount.scaleY
  ])
};

export const marsLayout = {
  plant: [596, 364],
  door: [735, 330],
  crystals: [126, 520],
  reunion: [580, 510]
};
