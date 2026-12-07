// Fold the old leaf along the perpendicular bisector of the dragged corner.
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function clipPolygon(points, distance, keepPositive) {
  const result = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = distance(a);
    const db = distance(b);
    const inside = keepPositive ? da >= 0 : da <= 0;
    if (inside) result.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const ratio = da / (da - db);
      result.push({x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio});
    }
  }
  return result;
}

function copyArtwork(source) {
  const clone = source.cloneNode(true);
  const originals = source.querySelectorAll('canvas');
  clone.querySelectorAll('canvas').forEach((canvas, i) => {
    canvas.getContext('2d').drawImage(originals[i], 0, 0);
  });
  const narration = source.querySelector('#narration');
  const copiedNarration = clone.querySelector('#narration');
  if (narration && copiedNarration) copiedNarration.dataset.scrollTop = narration.scrollTop;
  return clone;
}

export function createPageTurn({book, illustration, layer, preview, changePage}) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let flip = null;
  let frame = 0;

  function paint(x, y) {
    const {width, height, direction, front, back, shade} = flip;
    flip.x = x;
    flip.y = y;
    const dx = Math.max(.01, width - x);
    const dy = height - y;
    const length = Math.hypot(dx, dy);
    const nx = dx / length;
    const ny = dy / length;
    const midpoint = {x: (width + x) / 2, y: (height + y) / 2};
    const distance = p => (p.x - midpoint.x) * nx + (p.y - midpoint.y) * ny;
    const corners = [{x: 0, y: 0}, {x: width, y: 0}, {x: width, y: height}, {x: 0, y: height}];
    const frontPoints = clipPolygon(corners, distance, false);
    const foldedPoints = clipPolygon(corners, distance, true).map(p => {
      const offset = 2 * distance(p);
      return {x: p.x - offset * nx, y: p.y - offset * ny};
    });
    const screenX = px => direction > 0 ? px : width - px;
    const cssPolygon = points => points.length > 2
      ? `polygon(${points.map(p => `${screenX(p.x).toFixed(2)}px ${p.y.toFixed(2)}px`).join(',')})`
      : 'polygon(0 0, 0 0, 0 0)';

    front.style.clipPath = cssPolygon(frontPoints);
    back.style.clipPath = cssPolygon(foldedPoints);
    const angle = Math.atan2(ny, nx * direction) * 180 / Math.PI + 90;
    const distanceFromCenter = (width / 2 - midpoint.x) * nx + (height / 2 - midpoint.y) * ny;
    const shadowLine = `calc(50% - ${distanceFromCenter.toFixed(1)}px)`;
    back.style.backgroundImage = `linear-gradient(${angle}deg,
      #fff9e8 0%, #f5e6c9 calc(${shadowLine} - 43px),
      #dfc69f calc(${shadowLine} - 9px), #ac875c ${shadowLine})`;
    shade.style.backgroundImage = `linear-gradient(${angle}deg,
      transparent calc(${shadowLine} - 1px), #17142072 ${shadowLine},
      #18132328 calc(${shadowLine} + 18px), transparent calc(${shadowLine} + 48px))`;
  }

  function begin(page, direction) {
    if (flip) return false;
    const mobile = matchMedia('(max-width: 900px)').matches;
    const source = mobile ? illustration : book;
    const width = source.clientWidth;
    const height = source.clientHeight;
    if (!width || !height) return false;

    const front = document.createElement('div');
    front.className = 'leaf-face';
    const copy = copyArtwork(source);
    copy.removeAttribute('aria-label');
    copy.querySelector('.leaf-layer')?.remove();
    copy.classList.add('leaf-copy');
    copy.style.width = width + 'px';
    copy.style.height = height + 'px';
    front.append(copy);
    const back = document.createElement('div');
    back.className = 'leaf-back';
    const shade = document.createElement('div');
    shade.className = 'leaf-shadow';
    const next = preview(page);
    layer.style.width = width + 'px';
    layer.style.height = height + 'px';
    layer.replaceChildren(next, shade, front, back);
    layer.hidden = false;
    const copiedNarration = copy.querySelector('[data-scroll-top]');
    if (copiedNarration) copiedNarration.scrollTop = Number(copiedNarration.dataset.scrollTop);
    flip = {page, width, height, direction, front, back, shade, x: width, y: height};
    book.classList.add('page-in-motion');
    illustration.inert = true;
    book.querySelector('#narration').inert = true;
    paint(width, height);
    return true;
  }

  function finish(commit) {
    const page = flip.page;
    flip = null;
    layer.hidden = true;
    layer.replaceChildren();
    book.classList.remove('page-in-motion');
    illustration.inert = false;
    book.querySelector('#narration').inert = false;
    if (commit) changePage(page);
  }

  function animate(commit) {
    if (!flip || frame) return;
    const {width, height, x, y} = flip;
    const endX = commit ? -width * 1.12 : width;
    const endY = commit ? height * .82 : height;
    const duration = commit ? clamp(Math.abs(x - endX) / width * 295, 200, 630) : 270;
    const start = performance.now();
    function advance(time) {
      const t = clamp((time - start) / duration, 0, 1);
      const eased = 1 - (1 - t) ** 2.25;
      paint(x + (endX - x) * eased, y + (endY - y) * eased);
      if (t < 1) frame = requestAnimationFrame(advance);
      else {
        frame = 0;
        finish(commit);
      }
    }
    frame = requestAnimationFrame(advance);
  }

  return {
    get busy() { return Boolean(flip); },
    turn(page, direction) {
      if (reduceMotion.matches) changePage(page);
      else if (begin(page, direction)) animate(true);
    },
    start(page, direction) {
      return !reduceMotion.matches && begin(page, direction);
    },
    drag(dx, dy) {
      if (!flip || frame) return;
      const {width, height} = flip;
      paint(width - clamp(dx, 0, width * 1.15), height + clamp(dy, -height * .8, height * .36));
    },
    release(complete) { animate(complete); }
  };
}
