// The painted shell and fin artwork stay editable. Fixed layers provide the
// stepped silhouette, enamel shading, rivets, glass, and brass hardware.
const shell = [
  [-27,-88], [27,-88], [33,-77], [36,-63], [39,-37], [42,-4],
  [44,39], [43,66], [38,78], [29,83], [-29,83], [-38,78],
  [-43,66], [-44,39], [-42,-4], [-39,-37], [-36,-63], [-33,-77]
];
const cap = [
  [-30,-84], [-27,-93], [-22,-104], [-16,-115], [-9,-125],
  [-3,-132], [2,-134], [7,-129], [15,-119], [22,-106],
  [28,-95], [32,-84], [24,-80], [-23,-80]
];
const fin = [[-32,11],[-54,41],[-69,63],[-73,92],[-66,96],[-35,81]];
const finInset = [[-34,17],[-67,63],[-69,88],[-35,73]];

const ambientByScene = {
  garden: {warm: '#ffe3ae', cool: '#273d64', depth: '#233443'},
  shop: {warm: '#ffca85', cool: '#31505a', depth: '#2e3040'},
  mars: {warm: '#ffd39c', cool: '#514777', depth: '#36273e'},
  space: {warm: '#dbe9ff', cool: '#383977', depth: '#202645'}
};

function shape(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
}
function polygon(ctx, points, color) {
  shape(ctx, points);
  ctx.fillStyle = color;
  ctx.fill();
}
function pixels(ctx, color, ...rectangles) {
  ctx.fillStyle = color;
  for (const [x, y, w, h] of rectangles) ctx.fillRect(x, y, w, h);
}
function circle(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
}
function bolt(ctx, x, y, shadow, light) {
  pixels(ctx, shadow, [x,y,4,4]);
  pixels(ctx, light, [x,y,2,1]);
}
function enamel(ctx, base, light) {
  pixels(ctx, base, [-48,-137,96,222]);
  pixels(ctx, light.cool + '7d', [30,-137,18,222]);
  pixels(ctx, light.cool + '41', [20,-137,10,222], [-48,-137,13,222]);
  pixels(ctx, light.warm + '36', [-32,-137,20,222]);
  pixels(ctx, light.warm + '4a', [-26,-137,5,222]);
  pixels(ctx, light.warm + '23', [-12,-137,15,222]);
  // Stagger the transition from highlight to midtone like dithered sprite art.
  for (let y = -131; y < 80; y += 6) {
    const offset = (y / 6 | 0) % 2 === 0 ? 0 : 2;
    pixels(ctx, light.warm + '40', [-13 + offset,y,2,2]);
    pixels(ctx, light.cool + '45', [20 + offset,y+1,2,2]);
  }
}

export function drawRocketFin(ctx, direction, drawing, atmosphere) {
  const light = ambientByScene[atmosphere];
  ctx.save();
  ctx.scale(direction, 1);
  polygon(ctx, fin, light.depth);
  polygon(ctx, finInset, '#caa776');
  if (drawing) {
    ctx.save();
    shape(ctx, finInset);
    ctx.clip();
    ctx.drawImage(drawing, -72, 12, 40, 80);
    ctx.restore();
  }
  polygon(ctx, [[-70,88],[-36,73],[-36,77],[-68,94]], light.cool + 'b8');
  polygon(ctx, [[-66,62],[-34,19],[-36,25],[-67,67]], light.warm + '82');
  for (const [x,y] of [[-62,77],[-46,65],[-40,52]]) bolt(ctx, x, y, '#43505a', '#e0be8e');
  ctx.restore();
}

function panelLine(ctx, y) {
  pixels(ctx, '#31435474', [-43,y,86,2]);
  pixels(ctx, '#fff0bf69', [-42,y+2,84,1]);
}

export function drawRocketShell(ctx, design, atmosphere, signal) {
  const light = ambientByScene[atmosphere];
  polygon(ctx, [[-32,69], [32,69], [30,86], [23,94], [-23,94], [-30,86]], light.depth);
  pixels(ctx, '#436070', [-23,80,46,9]);
  pixels(ctx, '#172735', [-20,89,40,4]);
  for (let x = -21; x < 23; x += 7) pixels(ctx, '#8a9083', [x,82,2,5]);
  polygon(ctx, shell, light.depth);
  ctx.save();
  shape(ctx, shell);
  ctx.clip();
  ctx.translate(0, 1);
  enamel(ctx, design.color, light);
  for (const [x, y, width, height] of [[-45,-89,90,6],[-45,74,90,10],[-48,-89,5,172],[40,-89,7,172]]) {
    pixels(ctx, light.depth, [x,y,width,height]);
  }
  pixels(ctx, design.stripe, [-43,14,86,13], [-43,30,86,3]);
  pixels(ctx, light.cool + '69', [26,14,17,13]);
  pixels(ctx, light.warm + '65', [-27,15,10,2]);
  if (design.pattern !== 'none') {
    for (let y = -68; y < 72; y += 24) {
      for (let x = -26; x < 30; x += 25) {
        if (design.pattern === 'dots') circle(ctx, x, y, 3, 3, design.stripe);
        else pixels(ctx, design.stripe, [x-4,y,9,2], [x,y-4,2,9]);
      }
    }
  }
  for (const y of [-72, -11, 34, 65]) {
    panelLine(ctx, y);
    bolt(ctx, -35, y - 6, '#536470', light.warm);
    bolt(ctx, 27, y - 6, '#536470', light.warm);
  }
  ctx.restore();

  polygon(ctx, cap, light.depth);
  ctx.save();
  shape(ctx, cap);
  ctx.clip();
  ctx.translate(0, 3);
  enamel(ctx, design.nose, light);
  pixels(ctx, light.depth, [-34,-87,68,7]);
  pixels(ctx, '#d6b58b', [-28,-89,56,2]);
  pixels(ctx, light.warm + 'b3', [-8,-122,4,13], [-12,-113,4,11], [-17,-105,4,9]);
  ctx.restore();
  bolt(ctx, -19, -88, '#664e51', '#eed59c');
  bolt(ctx, 15, -88, '#664e51', '#eed59c');

  // Recessed porthole with two metal rings and a reflected light streak.
  circle(ctx, 1,-45,25,27,'#263644');
  circle(ctx, 0,-47,22,24,'#a88555');
  circle(ctx,-1,-48,20,22,'#dbbe82');
  circle(ctx, 0,-47,15,17,'#203b55');
  circle(ctx,-2,-50,12,13,'#49778a');
  circle(ctx,-5,-54,8,8,'#75a1aa');
  pixels(ctx, '#dae1c1', [-11,-58,7,3], [-12,-55,3,4], [7,-38,4,2]);
  for (const [x,y] of [[-20,-49],[17,-49],[-2,-69],[-2,-28]]) bolt(ctx,x,y,'#765e48','#f4d59a');

  pixels(ctx,'#273e4a',[-28,-6,56,12]);
  pixels(ctx,'#d7c7a0',[-27,-7,54,2]);
  ctx.fillStyle = '#fff2c4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 7px monospace';
  ctx.fillText(design.name.toUpperCase().slice(0,18),0,3,50);

  circle(ctx, 0, 49, 12, 12, '#42515b');
  circle(ctx, 0, 48, 10, 10, '#f1ca8d');
  if (design.sticker === 'star') {
    polygon(ctx, [[0,40],[2,46],[8,46],[3,49],[5,55],[0,51],[-5,55],[-3,49],[-8,46],[-2,46]], '#af6e49');
  } else if (design.sticker === 'planet') {
    circle(ctx,0,48,5,5,'#8d719d');
    polygon(ctx, [[-8,51],[7,44],[9,46],[-7,53]], '#746590');
  } else {
    pixels(ctx,'#71a481',[-6,44,12,9]);
    pixels(ctx,'#283d4d',[-4,46,2,3],[2,46,2,3]);
    pixels(ctx,'#fff6c4',[-1,50,2,1]);
  }

  pixels(ctx,'#263c4b',[-10,-23,20,6]);
  pixels(ctx,signal ? '#8adaaa' : '#719193',[-6,-22,4,2]);
  pixels(ctx,signal ? '#e9cc83' : '#9d8a73',[1,-22,4,2]);
}
