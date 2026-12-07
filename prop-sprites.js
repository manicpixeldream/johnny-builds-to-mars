// Each transparent atlas uses one object per quadrant. Trim once on load,
// then render at scene scale with the lowest opaque pixel on the ground.
export function loadProps(url) {
  const image = new Image();
  const frames = [];
  image.addEventListener('load', () => {
    const atlas = document.createElement('canvas');
    atlas.width = image.naturalWidth;
    atlas.height = image.naturalHeight;
    const ctx = atlas.getContext('2d', {willReadFrequently: true});
    ctx.drawImage(image, 0, 0);
    const {data} = ctx.getImageData(0, 0, atlas.width, atlas.height);
    for (let i = 0; i < 4; i++) {
      const column = i % 2;
      const row = Math.floor(i / 2);
      const x0 = Math.floor(atlas.width * column / 2);
      const x1 = Math.floor(atlas.width * (column + 1) / 2);
      const y0 = Math.floor(atlas.height * row / 2);
      const y1 = Math.floor(atlas.height * (row + 1) / 2);
      let left = x1;
      let right = x0;
      let top = y1;
      let bottom = y0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (data[(y * atlas.width + x) * 4 + 3] < 210) continue;
          left = Math.min(left, x);
          top = Math.min(top, y);
          right = Math.max(right, x);
          bottom = Math.max(bottom, y);
        }
      }
      if (right > left && bottom > top) {
        frames[i] = {left, top, width: right - left + 1, height: bottom - top + 1};
      }
    }
  });
  image.src = url;
  return {
    draw(ctx, index, x, y, height) {
      const frame = frames[index];
      if (!frame) return null;
      const width = Math.round(frame.width / frame.height * height);
      const left = Math.round(x - width / 2);
      const top = Math.round(y - height);
      ctx.drawImage(image, frame.left, frame.top, frame.width, frame.height, left, top, width, height);
      return {left, top, width, height};
    }
  };
}
