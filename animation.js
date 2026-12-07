// Draw on a coarse grid so the effects read as changing pixel shapes.
const PIXEL = 3;
const SMOKE_COLORS = ['#9995ac', '#c6b6bb', '#f6dbc4'];
const FIRE_COLORS = ['#c95546', '#ee8852', '#ffd17c', '#fff3bf'];

function blocks(ctx, x, y, rows, colors, pixel = PIXEL) {
  rows.forEach((row, yOffset) => {
    for (let xOffset = 0; xOffset < row.length; xOffset++) {
      if (row[xOffset] === " ") continue;
      const color = colors[Number(row[xOffset])];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x + xOffset * pixel), Math.round(y + yOffset * pixel), pixel, pixel);
    }
  });
}

const FLAMES = [
  ['01233210', '01233210', '00122100', '00123210', '00012100', '00021000', '00010000'],
  ['01233210', '01233210', '00133200', '00122100', '00012100', '00012100', '00001000', '00001000'],
  ['01233210', '00133210', '00123200', '00022100', '00012100', '00001000', '00000100'],
  ['01233210', '01233210', '00123200', '00122200', '00121000', '00011000', '00010000', '00100000']
];

export function drawExhaust(ctx, time) {
  const frame = Math.floor(time * 15) % FLAMES.length;
  blocks(ctx, -24, 86, FLAMES[frame], [null, ...FIRE_COLORS.slice(1)], 6);
  for (let i = 0; i < 6; i++) {
    const life = (time * 2.5 + i / 6) % 1;
    ctx.globalAlpha = .85 * (1 - life);
    ctx.fillStyle = FIRE_COLORS[1 + i % 3];
    ctx.fillRect(Math.round((i - 2.5) * life * 11), Math.round(113 + life * 58), 3, 3);
  }
  ctx.globalAlpha = 1;
}

const PUFFS = [
  ['  22  ', ' 2221 ', '222211', ' 1111 '],
  ['  221  ', ' 222211', '2222111', '2211110', ' 11000 '],
  ['  2221  ', ' 222111 ', '22221110', '22111110', ' 111000 ', '  0000  ']
];

export function drawSmoke(ctx, age, x, y, count, spread = 1) {
  for (let i = count - 1; i >= 0; i--) {
    const life = (age - i * .065) / 1.5;
    if (life < 0 || life >= 1) continue;
    const direction = i % 2 ? 1 : -1;
    const offset = (20 + (i * 23) % 95) * Math.sqrt(life) * spread;
    const pixel = 2 + Math.floor(life * 5);
    const frame = Math.min(2, Math.floor(life * 4));
    ctx.globalAlpha = Math.min(.9, (1 - life) * 1.6);
    blocks(ctx, x + direction * offset - pixel * 3, y - life * (23 + i % 5 * 7), PUFFS[frame], SMOKE_COLORS, pixel);
  }
  ctx.globalAlpha = 1;
}

export function drawImpact(ctx, age, x, y) {
  if (age < 0 || age > 2.5) return;
  drawSmoke(ctx, age, x, y, 18);
  if (age < .25) {
    ctx.globalAlpha = (1 - age / .25) * .8;
    const radius = 8 + age * 130;
    blocks(ctx, x - radius, y - radius, ['    2    ', '    2    ', '   121   ', '  11211  ', '222222222', '  11211  ', '   121   ', '    2    ', '    2    '], FIRE_COLORS, radius * 2 / 9);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 12; i++) {
    const speed = (i - 5.5) * 24;
    const height = Math.max(0, (73 + i % 4 * 31) * age - 160 * age ** 2);
    if (height === 0) continue;
    ctx.save();
    ctx.translate(Math.round(x + speed * age), Math.round(y - height));
    ctx.rotate(age * (i % 2 ? 9 : -8) + i);
    blocks(ctx, -5, -3, ['1221', '0110', ' 00 '], ['#80504c', '#b97563', '#e7a17a'], 3);
    ctx.restore();
  }
}

export function drawSkyActivity(ctx, time) {
  for (let i = 0; i < 14; i++) {
    const phase = (time * .32 + i * .39) % 1;
    const size = Math.floor(Math.sin(phase * Math.PI) * 4);
    const x = (i * 137 + 95) % 910 + 20;
    const y = (i * 73 + 21) % 180 + 10;
    ctx.globalAlpha = .24 + size * .16;
    ctx.fillStyle = i % 3 ? '#ffebbd' : '#b9d7ff';
    ctx.fillRect(x - size, y, size * 2 + 1, 1);
    ctx.fillRect(x, y - size, 1, size * 2 + 1);
  }
  const meteor = (time + 2) % 13;
  if (meteor < 1.1) {
    const x = 680 - meteor * 157;
    const y = 21 + meteor * 89;
    for (let i = 0; i < 12; i++) {
      ctx.globalAlpha = (1 - i / 12) * Math.sin(meteor * Math.PI / 1.1);
      ctx.fillStyle = i < 3 ? '#fff0b7' : '#aaaee9';
      ctx.fillRect(Math.round(x + i * 5), Math.round(y - i * 3), i < 3 ? 5 : 3, 2);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawWheel(ctx, x, y, angle) {
  blocks(ctx, x - 9, y - 9, [' 0000 ', '001100', '011110', '011110', '001100', ' 0000 '], ['#202c3c', '#586b75']);
  ctx.fillStyle = '#9aaba7';
  for (let spoke = 0; spoke < 4; spoke++) {
    const phase = angle + spoke * Math.PI / 2;
    ctx.fillRect(Math.round(x + Math.cos(phase) * 4 - 1), Math.round(y + Math.sin(phase) * 4 - 1), 3, 3);
  }
  ctx.fillRect(x - 1, y - 1, 3, 3);
}
