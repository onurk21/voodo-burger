(function () {
  'use strict';

  const duration = 2000;
  const resolution = 220;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const drops = [
    { release: .27, travel: .18, from: [.166, .340], at: [.088, .265], size: .91 },
    { release: .52, travel: .16, from: [.349, .278], at: [.333, .240], size: .77 },
    { release: .77, travel: .20, from: [.849, .351], at: [.908, .266], size: 1 },
    { release: 1.04, travel: .17, from: [.664, .296], at: [.692, .241], size: .87 },
    { release: 1.28, travel: .16, from: [.119, .306], at: [.088, .265], size: .48 }
  ];
  const fireSource = `
    precision mediump float;
    varying vec2 uv;
    uniform float seconds;
    uniform vec4 heat;

    float hash(vec2 point) {
      point = fract(point * vec2(123.34, 456.21));
      point += dot(point, point + 45.32);
      return fract(point.x * point.y);
    }
    float noise(vec2 point) {
      vec2 lattice = floor(point);
      vec2 f = fract(point);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(lattice), hash(lattice + vec2(1., 0.)), f.x),
        mix(hash(lattice + vec2(0., 1.)), hash(lattice + vec2(1., 1.)), f.x), f.y);
    }
    float fbm(vec2 point) {
      mat2 turn = mat2(.80, .60, -.60, .80);
      float sum = .55 * noise(point);
      point = turn * point * 2.04 + vec2(7.2, 2.8);
      sum += .29 * noise(point);
      return sum + .16 * noise(turn * point * 2.11 + vec2(3.2, 11.6));
    }
    vec4 flame(vec2 p, vec2 foot, float length, float width, float power, float seed, float bend) {
      if (power < .018 || abs(p.x - foot.x) > width * 2.8 || p.y < foot.y - .012 || p.y > foot.y + length * 1.11) return vec4(0.);
      float h = (p.y - foot.y) / max(length, .0001);
      float v = clamp(h, 0., 1.);
      float time = seconds * (2.6 + .1 * seed);
      float sway = .33 * sin(v * 5.5 - time * 1.6 + seed) + noise(vec2(v * 5.0 - time * 1.3, seed)) - .50;
      float x = (p.x - foot.x) / width - sway * (.14 + v) - bend * v;
      vec2 warp = vec2(x * 2.24 + seed * 2.7, v * 6.1 - time * 2.3);
      float billow = fbm(warp);
      float filaments = fbm(vec2((x + billow * .25) * 5.6 + seed, v * 8.4 - time * 3.4));
      float widthCurve = (1. - .78 * pow(v, .87)) * (.66 + .44 * billow);
      float field = widthCurve - abs(x) + (billow - .48) * (.35 + .53 * v);
      float edge = smoothstep(-.14, .25, field);
      float reach = 1. - smoothstep(.74, 1.05, h + (filaments - .50) * .35);
      float root = smoothstep(-.060, .018, h);
      float core = smoothstep(.06, .69, field + filaments * .28) * (1. - .65 * v);
      float opacity = edge * reach * root * power * (.67 + filaments * .33);
      vec3 amber = mix(vec3(1.0, .17, .012), vec3(1.0, .55, .052), smoothstep(.16, .76, core + .15 * billow));
      vec3 hot = mix(amber, vec3(1.0, .88, .49), smoothstep(.53, .94, core));
      return vec4(hot, opacity);
    }
    vec4 over(vec4 underneath, vec4 above) {
      float alpha = above.a + underneath.a * (1. - above.a);
      return vec4((above.rgb * above.a + underneath.rgb * underneath.a * (1. - above.a)) / max(.001, alpha), alpha);
    }
    void main() {
      vec4 fire = vec4(0.);
      fire = over(fire, flame(uv, vec2(.088, .265), .047 + heat.x * .31, .027 + heat.x * .028, heat.x * .88, 1.7, -.49));
      fire = over(fire, flame(uv, vec2(.333, .240), .026 + heat.y * .13, .025 + heat.y * .017, heat.y * .72, 3.1, -.23));
      fire = over(fire, flame(uv, vec2(.908, .266), .058 + heat.z * .34, .027 + heat.z * .026, heat.z * .89, 6.4, .17));
      fire = over(fire, flame(uv, vec2(.692, .241), .031 + heat.w * .18, .023 + heat.w * .023, heat.w * .75, 4.7, .36));
      gl_FragColor = fire;
    }`;

  const pictures = new Map();
  let active;

  function photograph(src) {
    if (pictures.has(src)) return pictures.get(src);
    const image = new Image();
    image.decoding = 'async';
    image.alt = '';
    const loading = { src, image, ready: false };
    const loaded = new Promise((resolve) => {
      image.addEventListener('load', () => resolve(true), { once: true });
      image.addEventListener('error', () => resolve(false), { once: true });
    });
    image.src = src;
    loading.promise = loaded.then(async (ok) => {
      if (ok && typeof image.decode === 'function') await image.decode().catch(() => {});
      loading.ready = ok && image.naturalWidth > 0;
      if (!loading.ready && pictures.get(src) === loading) pictures.delete(src);
      return loading.ready;
    });
    pictures.set(src, loading);
    if (pictures.size > 3) pictures.delete(pictures.keys().next().value);
    return loading;
  }

  function preload(src) {
    if (typeof src !== 'string' || !src) return Promise.resolve(false);
    return photograph(src).promise;
  }

  function shader(canvas) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const abandon = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
    const vertex = gl.createShader(gl.VERTEX_SHADER);
    const fragment = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(vertex, 'attribute vec2 point; varying vec2 uv; void main(){ uv = point * .5 + .5; gl_Position = vec4(point,0.,1.); }');
    gl.shaderSource(fragment, fireSource);
    gl.compileShader(vertex);
    gl.compileShader(fragment);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      abandon();
      return null;
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.useProgram(program);
    const attribute = gl.getAttribLocation(program, 'point');
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
    const seconds = gl.getUniformLocation(program, 'seconds');
    const heat = gl.getUniformLocation(program, 'heat');
    gl.viewport(0, 0, resolution, resolution);
    return {
      paint(time, heatLevels) {
        if (gl.isContextLost()) return false;
        gl.uniform1f(seconds, time);
        gl.uniform4fv(heat, heatLevels);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
      },
      dispose() {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        abandon();
      }
    };
  }

  function heatAt(age) {
    if (age <= 0) return 0;
    const onset = Math.min(1, age * 12);
    return onset * Math.exp(-Math.max(0, age - .08) * 4.1);
  }

  function makeLowFire() {
    const size = 112;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) return null;
    const raster = context.createImageData(size, size);
    const pixels = raster.data;
    const plumes = [[.088, .265, .30, .050], [.333, .240, .15, .040], [.908, .266, .33, .051], [.692, .241, .19, .039]];
    function hash(x, y) {
      let h = Math.imul(x, 1597334677) ^ Math.imul(y, -1529442223);
      h = Math.imul(h ^ h >>> 13, 1274126177);
      return ((h ^ h >>> 16) >>> 0) / 4294967295;
    }
    function noise(x, y) {
      const px = Math.floor(x);
      const py = Math.floor(y);
      let fx = x - px;
      let fy = y - py;
      fx = fx * fx * (3 - 2 * fx);
      fy = fy * fy * (3 - 2 * fy);
      const a = hash(px, py) * (1 - fx) + hash(px + 1, py) * fx;
      const b = hash(px, py + 1) * (1 - fx) + hash(px + 1, py + 1) * fx;
      return a * (1 - fy) + b * fy;
    }
    function clamp(number) { return Math.min(1, Math.max(0, number)); }
    return (target, time, heat) => {
      pixels.fill(0);
      plumes.forEach(([x, y, height, width], index) => {
        const intensity = heat[index];
        if (intensity < .035) return;
        const base = (1 - y) * size;
        const length = (.028 + height * intensity) * size;
        const reach = width * size;
        const start = Math.max(0, Math.floor(x * size - reach * 2));
        const end = Math.min(size, Math.ceil(x * size + reach * 2));
        for (let row = Math.max(0, Math.floor(base - length * 1.12)); row < Math.min(size, base + 1); row++) {
          const rawHeight = (base - row) / length;
          const v = clamp(rawHeight);
          const drift = (noise(index + v * 4.3, time * 9.3 - v * 5.4) - .5) * (1.2 * v + .18);
          for (let column = start; column < end; column++) {
            const localX = (column - x * size) / reach - drift;
            const texture = .64 * noise(localX * 2.9 + index * 6, v * 6.2 - time * 12)
              + .36 * noise(localX * 6.5 - index * 5, v * 11.4 - time * 21);
            const field = .92 - Math.abs(localX) - .76 * v + (texture - .5) * (.56 + .62 * v);
            const cover = clamp(field * 3.5) * clamp((1.06 - rawHeight - (texture - .5) * .23) * 5)
              * clamp((rawHeight + .065) * 12) * intensity;
            if (cover <= .025) continue;
            const core = clamp((field + texture * .22) * 1.32) * (1 - .58 * v);
            const offset = (row * size + column) * 4;
            pixels[offset] = 255;
            pixels[offset + 1] = 60 + core * 164;
            pixels[offset + 2] = 5 + core ** 2 * 101;
            pixels[offset + 3] = cover * 221;
          }
        }
      });
      context.putImageData(raster, 0, 0);
      target.drawImage(canvas, 0, 0, resolution, resolution);
    };
  }

  function paintParticles(context, time, showGlow) {
    if (!context) return;
    context.globalCompositeOperation = 'lighter';
    drops.forEach(({ release, travel, from, at, size }, index) => {
      const since = time - release;
      const age = since - travel;
      const [impactX, impactY] = at;
      const warmth = heatAt(age) * size;
      if (since >= 0 && age < 0) {
        const t = since / travel;
        const x = (from[0] + (impactX - from[0]) * t) * resolution;
        const y = (1 - from[1] + (from[1] - impactY) * t ** 2) * resolution;
        const bead = context.createRadialGradient(x - .25, y - .7, 0, x, y, 2.2);
        bead.addColorStop(0, '#fff2ca');
        bead.addColorStop(.36, '#ff9b38d9');
        bead.addColorStop(1, '#ee651900');
        context.fillStyle = bead;
        context.beginPath();
        context.ellipse(x, y, 1.55, 1.5 + t * 1.8, 0, 0, Math.PI * 2);
        context.fill();
      }
      if (warmth > .02) {
        const footX = impactX * resolution;
        const footY = (1 - impactY) * resolution;
        const glow = context.createRadialGradient(footX, footY, 0, footX, footY, 14 + 17 * warmth);
        glow.addColorStop(0, `rgba(255,161,64,${warmth * (showGlow ? .56 : .27)})`);
        glow.addColorStop(.48, `rgba(229,69,12,${warmth * .18})`);
        glow.addColorStop(1, '#dc2b0500');
        context.fillStyle = glow;
        context.fillRect(footX - 33, footY - 34, 66, 65);
      }
      if (age < 0 || age > .62) return;
      for (let grain = 0; grain < 7; grain++) {
        const seed = (index * 31 + grain * 17) % 29 / 29;
        const t = age - grain * .011;
        const life = .23 + seed * .30;
        if (t <= 0 || t > life) continue;
        const opacity = size * (1 - t / life) ** 1.32;
        const x = (impactX + (seed - .5) * .24 * t + Math.sin(grain + t * 7) * t * .018) * resolution;
        const y = (1 - impactY - t * (.19 + seed * .31) + t * t * .19) * resolution;
        context.fillStyle = `rgba(255,127,36,${opacity * .3})`;
        context.fillRect(x - .8, y - .8, 2, 2);
        context.fillStyle = `rgba(255,${142 + Math.floor(seed * 92)},${43 + Math.floor(seed * 92)},${opacity * .93})`;
        context.fillRect(x, y, .48 + seed * .54, .46 + seed * .55);
      }
    });
    context.globalCompositeOperation = 'source-over';
  }

  function cancel() {
    if (active) close(active, false);
  }

  function close(session, complete) {
    if (active !== session) return;
    window.VoodoSound?.stop();
    active = undefined;
    clearTimeout(session.timer);
    cancelAnimationFrame(session.frame);
    session.dialog.removeEventListener('close', session.abort);
    session.dialog.removeEventListener('cancel', session.abort);
    document.removeEventListener('visibilitychange', session.visibility);
    reduce.removeEventListener('change', session.preference);
    session.fire?.dispose();
    if (session.scene) {
      session.scene.remove();
      session.dialog.classList.remove('vx-grill-running');
    }
    if (complete && session.dialog.open) session.done();
    else if (session.scene && session.dialog.open && session.focused?.isConnected) session.focused.focus({ preventScroll: true });
  }

  function start(session, picture) {
    if (active !== session) return;
    clearTimeout(session.timer);
    if (!session.dialog.open || !picture.ready) {
      close(session, session.dialog.open);
      return;
    }
    const started = performance.now();
    const scene = document.createElement('div');
    scene.className = 'vx-grill-scene';
    const frame = document.createElement('div');
    frame.className = 'vx-grill-frame';
    const fireLayer = document.createElement('canvas');
    const details = document.createElement('canvas');
    const photo = picture.image.cloneNode();
    for (const canvas of [fireLayer, details]) {
      canvas.width = canvas.height = resolution;
      canvas.setAttribute('aria-hidden', 'true');
    }
    frame.setAttribute('aria-hidden', 'true');
    frame.append(photo, fireLayer, details);
    const skip = document.createElement('button');
    skip.className = 'vx-grill-skip';
    skip.type = 'button';
    skip.textContent = 'Geç';
    skip.addEventListener('click', () => close(session, true));
    scene.append(frame, skip);
    session.scene = scene;
    session.dialog.classList.add('vx-grill-running');
    session.dialog.append(scene);
    window.VoodoSound?.grillStart();
    skip.focus({ preventScroll: true });
    try { session.fire = shader(fireLayer); } catch { session.fire = null; }
    const context = details.getContext('2d');
    const heat = new Float32Array(4);
    let lowFire;
    let last = -Infinity;
    function paint(now) {
      if (active !== session) return;
      if (now - last >= 32) {
        last = now;
        const time = Math.max(0, (now - started) / 1000);
        heat.fill(0);
        drops.forEach(({ release, travel, size }, index) => {
          const emitter = index === 4 ? 0 : index;
          heat[emitter] = Math.max(heat[emitter], heatAt(time - release - travel) * size);
        });
        const paintedFire = session.fire?.paint(time, heat);
        if (!paintedFire) fireLayer.hidden = true;
        context?.clearRect(0, 0, resolution, resolution);
        if (!paintedFire && context && heat.some((value) => value > .035)) {
          lowFire ??= makeLowFire();
          lowFire?.(context, time, heat);
        }
        paintParticles(context, time, !paintedFire);
      }
      session.frame = requestAnimationFrame(paint);
    }
    session.timer = setTimeout(() => close(session, true), Math.max(0, duration - (performance.now() - started)));
    session.frame = requestAnimationFrame(paint);
  }

  function play({ dialog, src, done } = {}) {
    if (!dialog?.open || typeof done !== 'function' || typeof src !== 'string' || !src || reduce.matches || document.hidden) return false;
    cancel();
    const picture = photograph(src);
    const session = { dialog, done, focused: document.activeElement };
    session.abort = () => close(session, false);
    session.visibility = () => { if (document.hidden) close(session, true); };
    session.preference = () => { if (reduce.matches) close(session, true); };
    active = session;
    dialog.addEventListener('close', session.abort);
    dialog.addEventListener('cancel', session.abort);
    document.addEventListener('visibilitychange', session.visibility);
    reduce.addEventListener('change', session.preference);
    if (picture.ready) start(session, picture);
    else {
      session.timer = setTimeout(() => close(session, true), 300);
      picture.promise.then(() => start(session, picture));
    }
    return true;
  }

  window.VoodoGrill = Object.freeze({ play, preload, cancel });
}());
