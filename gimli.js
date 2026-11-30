document.querySelectorAll('.tab').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(tab=>tab.setAttribute('aria-selected',String(tab===button)));document.getElementById('command').textContent=button.dataset.command;}));

// Cuando esté listo el vídeo final, súbelo a este repositorio y escribe aquí su ruta.
// Ejemplo: const VIDEO_FILE = '/GimliForge_2.0_demo.mp4';
const VIDEO_FILE = '';
if (VIDEO_FILE && /^\/[a-zA-Z0-9_.-]+\.mp4$/.test(VIDEO_FILE)) {
  const video = document.createElement('video');
  video.src = VIDEO_FILE;
  video.controls = true;
  video.preload = 'metadata';
  video.playsInline = true;
  video.setAttribute('aria-label', 'Demostración de GimliForge 2.0');
  const fallback = document.createElement('a');
  fallback.href = VIDEO_FILE;
  fallback.textContent = 'Descargar el vídeo MP4';
  video.append(fallback);
  document.getElementById('video-slot').replaceChildren(video);
}

const canvas = document.getElementById('forge-effects');
if (canvas && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const context = canvas.getContext('2d');
  const fireCanvas = document.createElement('canvas');
  const fireContext = fireCanvas.getContext('2d');
  const fireRows = 90;
  let fireColumns, heat, firePixels;
  const embers = Array.from({length: 24}, () => ({
    x: Math.random(),
    phase: Math.random(),
    speed: .000035 + Math.random() * .00007,
    drift: 8 + Math.random() * 24,
    radius: .7 + Math.random() * 1.7
  }));
  let width = 1, height = 1, nextBolt = 0, bolt = null;
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth; height = innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    fireColumns = Math.min(420, Math.max(120, Math.ceil(width / 3)));
    fireCanvas.width = fireColumns;
    fireCanvas.height = fireRows;
    heat = new Uint8Array(fireColumns * fireRows);
    firePixels = fireContext.createImageData(fireColumns, fireRows);
  }
  addEventListener('resize', resize);
  resize();
  function makeBolt(now) {
    const startX = width * (.05 + Math.random() * .9);
    const startY = height * (.02 + Math.random() * .58);
    const points = [[startX, startY]];
    const step = height * (.018 + Math.random() * .016);
    for (let i = 1; i <= 11; i++) {
      const previous = points[i - 1];
      points.push([Math.max(12, Math.min(width - 12, previous[0] + (Math.random() - .5) * 54)),
                   startY + i * step]);
    }
    const branches = [3, 6, 8].map(index => {
      const arm = [points[index]];
      const direction = Math.random() < .5 ? -1 : 1;
      for (let i = 1; i <= 4; i++) {
        arm.push([arm[i - 1][0] + direction * (10 + Math.random() * 22),
                  arm[i - 1][1] + step * .65]);
      }
      return arm;
    });
    return {points, branches, until: now + 170};
  }
  function strokeBolt(points, alpha, thickness) {
    context.beginPath();
    points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
    context.strokeStyle = `rgba(255,214,132,${alpha})`;
    context.lineWidth = thickness;
    context.shadowColor = '#ffbd65';
    context.shadowBlur = 22;
    context.stroke();
    context.strokeStyle = `rgba(255,251,225,${alpha})`;
    context.lineWidth = Math.max(.6, thickness * .35);
    context.shadowBlur = 4;
    context.stroke();
    context.shadowBlur = 0;
  }
  function drawFire(now) {
    for (let x = 0; x < fireColumns; x++) {
      const swell = .88 + .13 * Math.sin(x * .047 + now * .0011) + .09 * Math.sin(x * .12 - now * .0017);
      const ignition = Math.min(255, (235 + Math.random() * 35) * swell);
      heat[(fireRows - 1) * fireColumns + x] = ignition;
    }
    for (let y = fireRows - 2; y >= 0; y--) {
      for (let x = 0; x < fireColumns; x++) {
        const drift = Math.floor(Math.random() * 5) - 2;
        const source = (y + 1) * fireColumns + Math.max(0, Math.min(fireColumns - 1, x + drift));
        heat[y * fireColumns + x] = Math.max(0, heat[source] - .8 - Math.random() * 1.3);
      }
    }
    for (let i = 0; i < heat.length; i++) {
      const value = heat[i];
      const offset = i * 4;
      const warmth = Math.max(0, Math.min(1, (value - 55) / 190));
      firePixels.data[offset] = Math.min(255, 160 + value * .45);
      firePixels.data[offset + 1] = Math.min(242, 25 + Math.max(0, value - 75) * 1.1);
      firePixels.data[offset + 2] = Math.max(0, value - 175) * .8;
      firePixels.data[offset + 3] = Math.round(Math.pow(warmth, 1.5) * 225);
    }
    fireContext.putImageData(firePixels, 0, 0);
    context.filter = 'blur(3px)';
    context.drawImage(fireCanvas, 0, height - 205, width, 211);
    context.filter = 'none';
    for (const ember of embers) {
      const progress = (now * ember.speed + ember.phase) % 1;
      const x = ember.x * width + Math.sin(now * .001 + ember.phase * 13) * ember.drift;
      const y = height - progress * 185;
      const opacity = Math.sin(progress * Math.PI) * .52;
      context.fillStyle = `rgba(255,192,91,${opacity})`;
      context.beginPath();
      context.arc(x, y, ember.radius, 0, Math.PI * 2);
      context.fill();
    }
  }
  function frame(now) {
    context.clearRect(0, 0, width, height);
    drawFire(now);
    if (now > nextBolt) {bolt = makeBolt(now); nextBolt = now + 950 + Math.random() * 1150;}
    if (bolt && now < bolt.until) {
      const alpha = .52 + .4 * Math.random();
      strokeBolt(bolt.points, alpha, 2.6);
      bolt.branches.forEach(branch => strokeBolt(branch, alpha * .55, 1.3));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
