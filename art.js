import {crossingLayout, marsLayout, workshopLayout, yard} from './scene-layout.js';
import {drawExhaust, drawImpact, drawSkyActivity, drawSmoke, drawWheel} from './animation.js';
import{state}from'./state.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canvas=document.querySelector('#scene'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
export const motion={tilt:0,crash:0,launch:0,rocketX:450,rocketY:300,johnnyY:500,crossTime:0,cameraX:0,cameraY:0,targetX:0,targetY:0,particles:[],time:0,impactAge:3,arrivalAge:2};
const earth=new Image();earth.src=new URL('./assets/neighborhood.png',import.meta.url);const mars=new Image();mars.src=new URL('./assets/mars.png',import.meta.url);const lane = new Image();
lane.src = new URL('./assets/moonbeam-lane.png', import.meta.url);
const workshop = new Image();
workshop.src = new URL('./assets/workshop.png', import.meta.url);
const finImages=[null,null];let finData=['',''];
const characters=new Image(),frames=[];characters.src=new URL('./assets/characters.png',import.meta.url);characters.onload=()=>{const c=document.createElement('canvas');c.width=characters.naturalWidth;c.height=characters.naturalHeight;const g=c.getContext('2d');g.drawImage(characters,0,0);const pixels=g.getImageData(0,0,c.width,c.height).data;for(let i=0;i<4;i++){const x0=Math.floor((i%2)*c.width/2),y0=Math.floor(Math.floor(i/2)*c.height/2),x1=Math.floor(x0+c.width/2),y1=Math.floor(y0+c.height/2);let left=x1,top=y1,right=x0,bottom=y0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(pixels[(y*c.width+x)*4+3]>100){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}frames.push({x:left,y:top,w:right-left+1,h:bottom-top+1})}};
function sprite(index, x, y, height) {
  const frame = frames[index];
  if (!frame || frame.w < 1) return false;
  const width = Math.round(height * frame.w / frame.h);
  const left = Math.round(x - width / 2);
  const top = Math.round(y - height + 7);
  ellipse(x, y + 4, width * .42, 4, '#17284045');
  ctx.drawImage(characters, frame.x, frame.y, frame.w, frame.h, left, top, width, height);
  if (index === 3 && !reduced) {
    const twinkle = Math.floor(motion.time * 7) % 7;
    if (twinkle < 4) star(left + width * .79, top + height * .09, 2 + twinkle, '#fff2bc');
  }
  return true;
}
const P={o:'#21303f',hair:'#614139',hairHi:'#98613e',skin:'#f6c18d',skinShadow:'#d59268',shirt:'#e6a052',shirtShade:'#ba7041',pants:'#476c86',shoe:'#283543'};
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function seeded(n){let s=n;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
export function star(x,y,s=3,c='#f4db9a'){rect(x-s,y,s*2+1,1,c);rect(x,y-s,1,s*2+1,c);rect(x-1,y-1,3,3,c)}
function stars(t,seed=12,opacity=1){if(reduced)t=0;const r=seeded(seed);for(let i=0;i<150;i++){const x=r()*960,y=r()*550,size=r();ctx.globalAlpha=opacity*(.35+.65*(.5+.5*Math.sin(t*.7+i)));if(size>.85)star(x,y,3,'#e8d6a1');else rect(x,y,size>.5?2:1,size>.5?2:1,'#c5d7e9')}ctx.globalAlpha=1}
function background(image) {
  if (image.complete && image.naturalWidth) {
    if (state.page === 0) {
      ctx.drawImage(image, -6 + motion.cameraX * .4, -6 + motion.cameraY * .3, 972, 612);
    } else {
      ctx.drawImage(image, 0, 0, 960, 600);
    }
  } else {
    rect(0, 0, 960, 600, '#101e43');
    stars(motion.time);
    rect(0, 470, 960, 130, '#3c6654');
  }
}
export function johnny(x,y,scale=3,walking=false){const f=walking?[0,1,0,2][Math.floor(motion.time*7)%4]:0;if(sprite(f,x,y,scale*34))return;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale*.65,scale*.65);const frame=walking?Math.floor(motion.time*8)%4:0,bob=walking&&frame%2?-1:0;ctx.translate(0,bob);ellipse(0,2,15,3,'#14223245');
// Hand-placed clusters: tousled hair, little backpack, freckles, turned-up cuffs.
poly([[-9,-25],[-12,-21],[-12,-8],[-8,-5],[-4,-8],[-4,-23]],'#385567');rect(-11,-21,5,11,'#5f7e82');rect(-11,-18,4,2,'#9fa98d');
poly([[-10,-38],[-7,-43],[4,-44],[10,-40],[11,-28],[6,-24],[-7,-25],[-11,-30]],'#392f37');
poly([[-9,-37],[-6,-40],[5,-40],[9,-36],[9,-25],[5,-22],[-4,-23],[-9,-28]],P.skin);rect(-10,-33,4,7,P.skinShadow);rect(-8,-34,3,5,P.skin);rect(-7,-39,4,6,P.hair);rect(-9,-38,4,10,P.hair);rect(-6,-42,10,6,P.hair);rect(-2,-43,7,5,'#724735');rect(2,-41,7,5,P.hairHi);rect(5,-38,5,3,P.hair);rect(-5,-42,4,2,'#9c6c47');rect(-11,-36,4,3,'#7f523b');rect(-7,-30,2,3,'#d3946a');rect(3,-33,3,3,'#233844');rect(3,-33,1,1,'#fff1cd');rect(8,-31,3,3,P.skin);rect(6,-27,2,1,'#bd765b');rect(2,-25,5,1,'#8f5d4d');rect(-1,-29,1,1,'#c58b64');rect(-3,-28,1,1,'#c58b64');
poly([[-7,-23],[5,-23],[9,-18],[8,-8],[-8,-8],[-10,-16]],'#965b3f');rect(-7,-22,13,13,P.shirt);rect(-7,-22,3,13,'#c48046');rect(-3,-21,7,2,'#f4bf6c');rect(-3,-23,7,2,'#e4ab76');rect(0,-17,5,5,'#edb263');rect(1,-16,3,1,'#b77844');rect(-8,-11,15,3,'#dd9951');rect(-5,-10,2,1,'#f4c077');rect(-11,-19,4,8,'#d79551');rect(-10,-11,4,4,P.skin);rect(-9,-11,1,3,P.skinShadow);rect(7,-18,4,8,'#e4a057');rect(8,-10,4,4,P.skin);rect(9,-9,2,2,'#efb98a');rect(-7,-7,14,4,'#344d64');rect(-6,-4,5,7+(frame===1?2:0),P.pants);rect(2,-4,5,7+(frame===3?2:0),'#587c92');rect(-6,1+(frame===1?2:0),5,2,'#9bada7');rect(2,1+(frame===3?2:0),5,2,'#b2bba9');rect(-7,3+(frame===1?2:0),7,4,P.shoe);rect(2,3+(frame===3?2:0),9,4,P.shoe);rect(-6,3+(frame===1?2:0),4,1,'#6c7880');rect(4,3+(frame===3?2:0),5,1,'#7f898a');ctx.restore()}
export function pip(x,y,scale=3){const age = motion.arrivalAge;
  const hop = reduced || age >= 1.15 ? 0 : Math.abs(Math.sin(age * Math.PI / .575)) * (1 - age / 1.2) * 22;
  if (sprite(3, x, y - hop, Math.round(scale * 27))) return;ctx.save();ctx.translate(x,y+Math.sin(motion.time*2)*2);ctx.scale(scale,scale);ellipse(0,1,12,3,'#482e4e55');rect(-6,-18,12,17,'#74b985');rect(-8,-16,16,10,'#98d99b');rect(-6,-18,12,2,'#c6e7a2');rect(-9,-13,3,6,'#4d926e');rect(7,-13,3,6,'#4d926e');rect(-5,-13,3,4,'#223741');rect(2,-13,3,4,'#223741');rect(-4,-13,1,1,'#fff8d0');rect(3,-13,1,1,'#fff8d0');rect(-3,-7,6,1,'#406c62');rect(-6,-7,2,2,'#f0a49a');rect(5,-7,2,2,'#f0a49a');rect(-2,-23,2,5,'#73b780');star(-1,-24,2,'#f6d28f');rect(-7,0,5,3,'#477760');rect(3,0,5,3,'#477760');rect(9,-7,6,5,'#dba75c');rect(9,-7,6,1,'#f6d394');ctx.restore()}
const tailFrames = [
  [[-8,-6],[-11,-7],[-13,-9],[-13,-12]],
  [[-8,-6],[-11,-8],[-12,-11],[-11,-14]],
  [[-8,-6],[-10,-9],[-10,-12],[-8,-14]],
  [[-8,-6],[-11,-7],[-14,-7],[-15,-10]]
];
function cat(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(2.1, 2.1);
  const frames = [0, 0, 1, 2, 1, 0, 3, 0];
  const pose = frames[Math.floor(motion.time * 5) % frames.length];
  tailFrames[pose].forEach(([tx, ty], index) => rect(tx, ty, 4, 3, index % 2 ? '#bf825e' : '#da986c'));
  rect(-7,-8,14,8,'#d9976b');
  rect(5,-14,9,9,'#e6b386');
  poly([[5,-13],[6,-18],[10,-13]],'#d9976b');
  poly([[10,-13],[14,-17],[14,-10]],'#d9976b');
  const blink = !reduced && motion.time % 4.3 > 4.08;
  rect(8,-11,2,blink ? 1 : 2,'#2e4641');
  rect(13,-11,2,blink ? 1 : 2,'#2e4641');
  rect(-6,-1,3,4,'#b77d5e');
  rect(4,-1,3,4,'#b77d5e');
  ctx.restore();
}
function bodyPath(){ctx.beginPath();ctx.moveTo(-33,-88);ctx.lineTo(33,-88);ctx.lineTo(41,80);ctx.lineTo(-41,80);ctx.closePath()}
export function rocket(x,y,scale=1,angle=0,fire=false){const r=state.rocket;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);ctx.scale(scale,scale);if (fire) drawExhaust(ctx, motion.time);
// The same saved images are drawn on the same fin paths in every scene.
for(let i=0;i<2;i++){ctx.save();if(i===1)ctx.scale(-1,1);if(state.attached[i]){poly([[-32,11],[-72,62],[-75,96],[-33,76]],'#213746');poly([[-34,17],[-67,63],[-69,88],[-35,73]],'#d09b62');if(state.fins[i]){if(finData[i]!==state.fins[i]){finData[i]=state.fins[i];finImages[i]=new Image();finImages[i].src=state.fins[i]}if(finImages[i]?.complete){ctx.save();poly([[-34,17],[-67,63],[-69,88],[-35,73]],'#d09b62');ctx.beginPath();ctx.moveTo(-34,17);ctx.lineTo(-67,63);ctx.lineTo(-69,88);ctx.lineTo(-35,73);ctx.closePath();ctx.clip();ctx.drawImage(finImages[i],-72,12,40,80);ctx.restore()}}rect(-38,39,5,35,'#263a46')}ctx.restore()}
bodyPath();ctx.fillStyle='#233947';ctx.fill();ctx.save();bodyPath();ctx.clip();rect(-37,-85,74,163,r.color);rect(-37,-85,8,163,'#14283b33');rect(24,-85,11,163,'#fff6d93d');rect(-37,16,74,10,r.stripe);rect(-37,30,74,3,r.stripe);if(r.pattern==='dots'){for(let yy=-65;yy<75;yy+=22)for(let xx=-25;xx<30;xx+=23)ellipse(xx,yy,3,3,r.stripe)}if(r.pattern==='stars'){for(let j=0;j<8;j++)star(-23+(j%3)*23,-60+Math.floor(j/3)*48,4,r.stripe)}ctx.restore();poly([[-34,-86],[0,-140],[34,-86]],'#213746');poly([[-28,-88],[0,-133],[28,-88]],r.nose);poly([[-25,-89],[0,-130],[-7,-88]],'#fff0d730');for(let sy=-75;sy<75;sy+=24){rect(-32,sy,2,2,'#72877f');rect(30,sy,2,2,'#72877f')}rect(-28,-80,2,132,'#fff4cb55');rect(20,-77,2,125,'#243d4825');rect(-27,57,54,2,'#57746a44');rect(-38,76,76,7,'#324857');rect(-26,82,52,8,'#253342');ellipse(0,-44,24,25,'#293d4a');ellipse(0,-44,19,20,'#e7c986');ellipse(0,-44,15,16,'#426c83');ellipse(-5,-49,7,8,'#9dcad0');rect(-9,-54,6,3,'#d6e7d0');rect(-8,-24,16,3,'#1d3b4d');if(state.page===2)rect(-4,-25,8,3,Math.floor(motion.time*3)%2?'#84e7b7':'#43866f');for(let i=-1;i<=1;i++)rect(i*18-1,67,3,3,'#7d8c87');if(r.sticker==='star')star(0,50,8,'#d3a04e');else if(r.sticker==='planet'){ellipse(0,50,8,8,'#9b88a8');poly([[-15,57],[13,40],[17,43],[-14,60]],'#f3bd7e')}else{rect(-9,43,18,14,'#86b082');rect(-5,45,3,3,'#243f48');rect(3,45,3,3,'#243f48')}
ctx.fillStyle='#314e57';ctx.textAlign='center';ctx.font='bold 7px monospace';ctx.fillText(r.name.toUpperCase().slice(0,18),0,5,61);ctx.restore()}
function toolbox(x,y){rect(x-30,y-20,60,30,'#3a4f58');rect(x-27,y-18,54,9,'#b77451');rect(x-8,y-28,16,8,'#243c48');rect(x-4,y-25,8,5,'#b79568');rect(x-4,y-8,8,10,'#e2ba73');if(state.world.toolbox){poly([[x-30,y-20],[x-21,y-44],[x+30,y-44],[x+30,y-20]],'#b37755');rect(x-19,y-34,37,8,'#ecd99a')}}
function mailbox(x,y){rect(x-3,y,6,38,'#7a6a59');rect(x-20,y-20,40,24,'#467d79');rect(x-16,y-24,32,5,'#7aa39a');rect(x+14,y-17,4,21,'#2a4b55');if(state.world.mailbox)poly([[x+17,y+3],[x+37,y+12],[x+37,y+6],[x+17,y-3]],'#d7b77a');rect(x+1,y-33,3,20,'#e2bc7b');rect(x+3,y-33,11,7,'#e89979')}
function engine(){
const mount = workshopLayout.engineMount;
ctx.save();
ctx.translate(mount.x, mount.y);
ctx.scale(mount.scaleX, mount.scaleY);
rect(159,198,650,320,'#15242d88');
rect(150,190,650,320,'#573e3f');
rect(155,194,640,309,'#9e6c55');
rect(162,200,626,299,'#182e40');
rect(165,205,620,290,'#324c56');
for (const x of [157, 791]) {
  for (const y of [198, 498]) {
    rect(x-3,y-3,7,7,'#593e42');
    rect(x-2,y-2,4,4,'#d5ab6d');
  }
}rect(178,218,594,264,'#1b3643');for(let i=0;i<3;i++){const x=290+i*180;rect(x-56,275,112,132,'#769a8860');rect(x-50,281,100,120,'#152b39');ctx.strokeStyle=['#edab70','#8ec5bd','#c5a3d0'][i];ctx.lineWidth=5;ctx.setLineDash([7,8]);ctx.strokeRect(x-44,287,88,108);ctx.setLineDash([]);if(state.engine[i]){rect(x-35,299,70,83,['#df9d69','#76a9a6','#a28abd'][i]);for(let j=0;j<5;j++)rect(x-25+j*11,310,4,57,'#f4d69877');if(i===0){for(let k=0;k<5;k++){rect(x-25+k*11,314,5,49,'#f5d792');rect(x-24+k*11,318,2,40,'#bd7649')}}else if(i===1){for(let k=0;k<4;k++){ctx.save();ctx.translate(x,340);ctx.rotate(k*Math.PI/2 + (state.done.includes(5) ? motion.time*1.6 : 0));rect(-10,-35,20,70,'#d6d2a0');ctx.restore()}rect(x-19,321,38,38,'#a8c5ae');rect(x-7,333,14,14,'#426e73')}else{poly([[x,306],[x+9,330],[x+28,340],[x+9,349],[x,373],[x-9,349],[x-28,340],[x-9,330]],'#f3ddab');rect(x-3,333,6,14,'#fff3d2')}}ctx.fillStyle='#d8cfac';ctx.font='13px monospace';ctx.textAlign='center';ctx.fillText(['GLOW-COIL','MOON GEAR','BRAVE SPARK'][i],x,438);if(i<2){rect(x+55,336,68,8,'#627c70');if(state.engine[i]&&state.engine[i+1]){const offset=(state.alignment-50)*.65;rect(x+55,338,28,4,'#e9ce8a');rect(x+84,338+offset,15,4,'#e9ce8a');rect(x+101,338,22,4,'#e9ce8a');
if (state.done.includes(5)) {
  const pulse = Math.floor(motion.time * 28) % 62;
  rect(x + 56 + pulse, 337, 5, 6, '#fff5b7');
}}}}
for(let i=0;i<2;i++){rect(290+i*360,458,30,12,state.switches[i]?'#8fce9b':'#d29476')}for(let i=0;i<13;i++)rect(205+i*44,231,12,4,'#728d83');if(state.world.screw)star(750,455,5,'#efd08b');
ctx.restore();
groundedRocket(803, 486, .65);
johnny(191, 535, 3);
}
function space(t){rect(0,0,960,600,'#111d3c');for(let j=0;j<30;j++){const a=.02+(.5+.5*Math.sin(j))*.02;rect(j*37-100,0,90,600,`rgba(131,90,155,${a})`)}stars(t);ellipse(820,120,93,91,'#b17b8d');ellipse(802,105,73,73,'#cb919a');for(let i=0;i<12;i++)rect(758+(i%3)*35,54+i*9,45,6,i%2?'#e8b0a3':'#b28399');poly([[688,171],[932,51],[945,63],[700,186]],'#dfc198');poly([[695,180],[942,61],[944,66],[698,188]],'#e6d4af');ellipse(105,460,68,68,'#588c9f');ellipse(89,445,48,49,'#88a9ab');rect(67,422,30,20,'#c2c3a8');rect(105,468,23,32,'#467186');const pts=[[250,110],[370,75],[450,155],[365,240],[245,220]];ctx.strokeStyle='#e5c886';ctx.lineWidth=2;ctx.setLineDash([4,7]);ctx.beginPath();state.stars.forEach((v,i)=>{const p=pts[v];i?ctx.lineTo(...p):ctx.moveTo(...p)});if(state.stars.length===5)ctx.lineTo(...pts[state.stars[0]]);ctx.stroke();ctx.setLineDash([]);pts.forEach(([x,y],i)=>star(x,y,state.stars.includes(i)?8:5,state.stars.includes(i)?'#f6d898':'#a4bcdb'));rect(733,358+Math.sin(t)*5,48,30,'#75b9a0');rect(739,364+Math.sin(t)*5,36,18,'#25474e');star(757,373+Math.sin(t)*5,4,'#e9ddad');rocket(motion.rocketX,motion.rocketY,.65,.25,true)}
function street(t) {
  background(lane);
  const {center, roadTop, roadBottom} = crossingLayout;
  for (let y = roadTop + 10; y < roadBottom - 15; y += 26) {
    rect(center - 52, y, 104, 13, '#e2dac0');
    rect(center - 52, y + 11, 104, 2, '#9b9c94');
  }
  for (let x = 25; x < 960; x += 88) {
    if (Math.abs(x - center) > 126) rect(x, 423, 38, 3, '#c3ad82');
  }
  const safe = (t % 14) > 8;
  motion.crossTime = t % 14;
  for (let i = 0; i < 2; i++) {
  const phase = t % 14;
  const stop = i ? 300 : 253;
  const departing = phase < 3;
  const enter = Math.max(0, Math.min(1, (phase - 3) / 4.6));
  // The signal turns red before the stopped cars drive through the crossing.
  const x = departing
    ? stop + (1130 - stop) * (phase / 3) ** 1.7
    : -108 + (stop + 108) * (1 - (1 - enter) ** 2);
  const y = 376 + i * 101;
  ctx.save();
  if (i) {ctx.translate(960, 0); ctx.scale(-1, 1);}
  const body = i ? '#7694a8' : '#c28365';
  const edge = i ? '#405e73' : '#79514d';
  const highlight = i ? '#afc4c3' : '#efb689';
  ellipse(x + 2, y + 30, 52, 7, '#18243968');
  poly([[x-48,y+19],[x-48,y-4],[x-29,y-10],[x-17,y-31],[x+18,y-31],[x+37,y-10],[x+49,y-4],[x+52,y+18],[x+44,y+25],[x-44,y+25]], edge);
  poly([[x-44,y+16],[x-44,y-1],[x-27,y-8],[x-13,y-27],[x+16,y-27],[x+33,y-8],[x+45,y-2],[x+47,y+16],[x+41,y+20],[x-40,y+20]], body);
  poly([[x-20,y-10],[x-10,y-23],[x+13,y-23],[x+27,y-10]], '#354b61');
  rect(x-8,y-23,3,13,highlight);
  rect(x+3,y-21,13,2,'#91aaba');
  rect(x-35,y+1,72,2,highlight);
  rect(x-3,y+5,2,12,edge);
  rect(x+7,y+6,9,2,'#edc9a0');
  rect(x+38,y+10,12,4,'#a6a7a2');
  drawWheel(ctx, x-12, y+23, reduced ? 0 : x/9);
  drawWheel(ctx, x+33, y+23, reduced ? 0 : x/9);
  rect(x+43,y+1,7,6,'#f5d590');
  rect(x-45,y+4,6,6,enter===1 ? '#ff9c83' : '#a85857');
  ctx.restore();
}
  ellipse(590, 313, 14, 4, '#1b253a50');
  rect(587, 231, 7, 82, '#425858');
  rect(579, 220, 28, 50, '#1d3442');
  rect(584, 226, 18, 15, safe ? '#385a4c' : '#ec9f7d');
  rect(584, 248, 18, 15, safe ? '#a9d09b' : '#385a4c');
  if (!state.crossing.part) {
    const [x, y] = crossingLayout.coil;
    ellipse(x, y + 13, 20, 4, '#1b253a60');
    rect(x - 18, y - 6, 36, 16, '#8da57e');
    for (let i = 0; i < 5; i++) rect(x - 13 + i * 6, y - 10, 3, 23, '#e8ca8c');
    star(x, y - 16, 5, '#f5d784');
  }
  johnny(center, motion.johnnyY, 2.2, motion.walking);
  if (state.world.cat) cat(390, 550);
}

function groundedRocket(x, y, scale, angle = 0) {
  ellipse(x + 3, y + 88 * scale, 54 * scale, 9 * scale, '#15253270');
  rocket(x, y, scale, angle);
}

function crashSite() {
  const [roofX, roofY] = yard.roof;
  const progress = Math.min(1, motion.crash / 2.8);
  if (progress < 1) {
    if (!reduced) {
      const angle = 2.6 + (progress - 1) * Math.PI * 2;
      const scale = .44;
      const x = 515 + (roofX - Math.sin(angle) * 135 * scale - 515) * progress;
      const y = 42 + (roofY + Math.cos(angle) * 135 * scale - 42) * progress ** 2;
      rocket(x, y, scale, angle, progress < .97);
    }
    return;
  }
  const landing = reduced ? 1 : Math.min(1, motion.impactAge / .8);
  const {x, y, scale} = yard.rocket;
  if (landing === 1) groundedRocket(x, y, scale, -.15);
  else rocket(roofX - 32 + (x - roofX + 32) * landing, roofY - 37 + (y - roofY + 37) * landing ** 1.65, .44 + (scale - .44) * landing, 2.6 - 2.75 * landing);
  if (!reduced) drawImpact(ctx, motion.impactAge, roofX, roofY);
}

function garden(time) {
  background(earth);
  drawSkyActivity(ctx, time);
  if (state.page !== 0) {
    rect(0, 0, 960, 600, '#0d1b3425');
    if (!state.world.lamp) {
      poly([[678,302],[678,269],[684,260],[694,256],[705,260],[714,272],[714,302]], '#17324c');
      poly([[761,265],[793,265],[793,303],[761,303]], '#17324c');
      rect(694, 264, 2, 37, '#122538');
      rect(776, 266, 2, 37, '#122538');
    }
    if (state.world.roof && (state.page !== 1 || motion.crash >= 3)) {
      poly([[687,220],[696,207],[703,212],[713,204],[721,218],[711,230],[694,232]], '#9e5b57');
      poly([[691,220],[699,212],[704,217],[713,211],[716,218],[707,226],[695,227]], '#253148');
    }
    if (state.page === 1 && motion.crash > 0) crashSite();
    if (state.page !== 1) {
      const {x, y, scale} = yard.rocket;
      if (state.page === 7) {
        ellipse(x, 531, 103, 13, '#192a3a60');
        poly([[x-98,538],[x-62,515],[x+62,515],[x+98,538]], '#827382');
        poly([[x-98,538],[x+98,538],[x+98,548],[x-98,548]], '#574d63');
        rect(x-94, 539, 187, 2, '#c1968a');
        for (const side of [-1, 1]) {
          const light = x + 72 * side;
          rect(light - 4, 532, 8, 5, '#edd291');
          if (!reduced && Math.floor(time * 3) % 2 === 0) star(light, 532, 4, '#ffe8ad');
        }
      }
      if (!(state.page === 7 && motion.launch > 0)) {
        groundedRocket(x, y, scale, state.page === 2 ? -.15 : 0);
      }
      johnny(250, 522, 3);
      toolbox(yard.toolbox[0], yard.toolbox[1] + 21);
      mailbox(yard.mailbox[0], yard.mailbox[1] + 17);
      cat(...(state.world.cat ? yard.cats.following : yard.cats.garden));
    }
    if (state.page === 3) {
      yard.fins.forEach(([x, y], index) => {
        if (state.found[index]) return;
        poly([[x-16,y],[x+13,y-27],[x+12,y+23],[x-16,y+28]], '#d7b87b');
        star(x-8, y-11, 4, '#ffe0a0');
      });
    }
  }
  for (let i = 0; i < 7; i++) {
    ctx.globalAlpha = .4 + .4 * Math.sin(time + i);
    rect(180 + i * 83 + Math.sin(time * .4 + i) * 12, 510 + Math.sin(time + i) * 20, 2, 2, '#e3dda1');
  }
  ctx.globalAlpha = 1;
}

function launchScene(time) {
  const countdown = motion.launch;
  const flight = Math.max(0, countdown - 3);
  const altitude = Math.min(1, flight / 3.6);
  const skyBlend = reduced ? Number(flight > 0) : Math.min(1, Math.max(0, (altitude - .22) / .65));
  if (skyBlend < 1) {
    garden(time);
    if (!reduced && flight > 0) drawSmoke(ctx, flight, yard.rocket.x, 540, 27, 2.7);
    rect(0, 0, 960, 600, `rgba(17,29,60,${skyBlend})`);
  } else {
    rect(0, 0, 960, 600, '#111d3c');
  }
  if (skyBlend > 0) {
    ctx.save();
    ctx.translate(0, reduced ? 0 : Math.min(50, flight * 10));
    stars(time, 12, skyBlend);
    ctx.restore();
  }
  const rocketY = reduced ? (flight > 0 ? 305 : 450) : 450 - 163 * Math.min(1, altitude * 1.9);
  const x = yard.rocket.x + 80 * altitude;
  rocket(x, rocketY, yard.rocket.scale, 0, flight > 0);
  if (countdown < 3) {
    ctx.fillStyle = '#fff0ba';
    ctx.font = 'bold 100px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(3 - Math.floor(countdown)), 480, 210);
  }
}

export function render(time) {
  motion.time = reduced ? 0 : time;
  ctx.clearRect(0, 0, 960, 600);
  ctx.save();
  if (state.page === 1 && motion.tilt && !motion.crash && !reduced) {
    ctx.translate(480, 300);
    ctx.rotate(motion.tilt * Math.PI / 180);
    ctx.translate(-480, -300);
  }
  if (state.page === 4) street(time);
  else if (state.page === 5) {
    background(workshop);
    engine();
  } else if (state.page === 8) space(motion.time);
  else if (state.page === 9) {
    background(mars);
    groundedRocket(340, 433, .9);
    johnny(470,510,3);
    if (state.pip) {
      const age = reduced ? 1 : Math.min(1, motion.arrivalAge / 1.1);
      const [x, y] = marsLayout.reunion;
      const [plantX, plantY] = marsLayout.plant;
      pip(plantX + (x - plantX) * age, plantY + 27 + (y - plantY - 27) * age, 2.1 + age * 1.3);
    }
    if (state.world.cat) cat(235,525);
  } else if (state.page === 7 && motion.launch > 0) launchScene(motion.time);
  else garden(motion.time);
  ctx.restore();
  for (const particle of motion.particles) {
    ctx.globalAlpha = particle.life;
    rect(particle.x, particle.y, particle.size, particle.size, particle.color);
  }
  ctx.globalAlpha = 1;
}
export function burst(x,y){if(reduced)return;for(let i=0;i<22;i++)motion.particles.push({x,y,vx:(Math.random()-.5)*160,vy:-Math.random()*140,size:2+Math.floor(Math.random()*4),color:['#f2ce8f','#9fceb4','#e9a18c'][i%3],life:1})}
export function tick(dt){motion.impactAge+=dt;motion.arrivalAge+=dt;if(!reduced){motion.cameraX+=(motion.targetX-motion.cameraX)*Math.min(1,dt*4);motion.cameraY+=(motion.targetY-motion.cameraY)*Math.min(1,dt*4)}motion.particles=motion.particles.filter(p=>p.life>0);motion.particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;p.life-=dt*.8})}

// Render a preview without committing the chapter or advancing its activity.
export function capturePage(page) {
  const snapshot = document.createElement('canvas');
  snapshot.width = canvas.width;
  snapshot.height = canvas.height;
  const oldPage = state.page;
  const oldMotion = {...motion};
  try {
    state.page = page;
    Object.assign(motion, {
      tilt: 0, crash: page === 1 && state.done.includes(1) ? 3 : 0, impactAge: 3,
      arrivalAge: 2, launch: 0, rocketX: 480, rocketY: 410, walking: false,
      johnnyY: state.crossing.part && !state.crossing.home ? crossingLayout.farSide : crossingLayout.nearSide,
      particles: []
    });
    render(oldMotion.time);
    snapshot.getContext('2d').drawImage(canvas, 0, 0);
  } finally {
    state.page = oldPage;
    Object.assign(motion, oldMotion);
    render(oldMotion.time);
  }
  return snapshot;
}
