import { ComponentType } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView, type WebViewProps } from 'react-native-webview';
import { KINETIC_CLOTH_BANNER_DATA_URI } from './kineticClothBannerData';

const NativeWebView = WebView as unknown as ComponentType<WebViewProps>;

const CLOTH_HTML = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      overflow: hidden;
      background: transparent;
    }
    canvas {
      display: block;
      width: 100% !important;
      height: 100% !important;
      background: transparent;
    }
  </style>
</head>
<body>
  <canvas id="cloth"></canvas>
  <script>
    (() => {
      const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
      const canvas = document.getElementById('cloth');
      if (!canvas) return;

      const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
      if (!gl) return;

      // 1. Offscreen 2D texture canvas (1280x800)
      const W = 1280, H = 800;
      const texCanvas = document.createElement('canvas');
      texCanvas.width = W;
      texCanvas.height = H;
      const x = texCanvas.getContext('2d', { willReadFrequently: true });

      let bannerReady = false;
      const bannerImg = new Image();

      function drawClothTexture() {
        if (bannerReady && bannerImg.complete && bannerImg.naturalWidth > 0) {
          x.drawImage(bannerImg, 0, 0, W, H);
        } else {
          const g = x.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, '#190406');
          g.addColorStop(0.35, '#0e0304');
          g.addColorStop(0.7, '#0a0a0a');
          g.addColorStop(1, '#140305');
          x.fillStyle = g;
          x.fillRect(0, 0, W, H);
        }

        // Red accent borders
        x.strokeStyle = 'rgba(217, 4, 22, 0.75)';
        x.lineWidth = 4.5;
        x.strokeRect(36, 36, W - 72, H - 72);
        x.lineWidth = 1.5;
        x.strokeStyle = 'rgba(255, 35, 54, 0.4)';
        x.strokeRect(48, 48, W - 96, H - 96);

        // Corner brackets
        const cornerLen = 35;
        x.strokeStyle = '#D90416';
        x.lineWidth = 3;
        x.beginPath(); x.moveTo(30, 30 + cornerLen); x.lineTo(30, 30); x.lineTo(30 + cornerLen, 30); x.stroke();
        x.beginPath(); x.moveTo(W - 30 - cornerLen, 30); x.lineTo(W - 30, 30); x.lineTo(W - 30, 30 + cornerLen); x.stroke();
        x.beginPath(); x.moveTo(30, H - 30 - cornerLen); x.lineTo(30, H - 30); x.lineTo(30 + cornerLen, H - 30); x.stroke();
        x.beginPath(); x.moveTo(W - 30 - cornerLen, H - 30); x.lineTo(W - 30, H - 30); x.lineTo(W - 30, H - 30 - cornerLen); x.stroke();

        // Carbon weave overlay
        x.globalAlpha = 0.65;
        for (let yy = 0; yy < H; yy += 3) {
          x.strokeStyle = 'rgba(255,255,255,0.015)';
          x.lineWidth = 1;
          x.beginPath(); x.moveTo(0, yy + 0.5); x.lineTo(W, yy + 0.5); x.stroke();
        }
        for (let xx = 0; xx < W; xx += 3) {
          x.strokeStyle = 'rgba(217,4,22,0.025)';
          x.lineWidth = 1;
          x.beginPath(); x.moveTo(xx + 0.5, 0); x.lineTo(xx + 0.5, H); x.stroke();
        }
        x.globalAlpha = 1;
      }

      const glTex = gl.createTexture();
      function uploadTexture() {
        gl.bindTexture(gl.TEXTURE_2D, glTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texCanvas);
      }

      bannerImg.onload = () => {
        bannerReady = true;
        drawClothTexture();
        uploadTexture();
      };
      bannerImg.src = ${JSON.stringify(KINETIC_CLOTH_BANNER_DATA_URI)};
      drawClothTexture();
      uploadTexture();

      // 2. WebGL Shaders (Ambient + Key + Crimson Rim)
      const vsSource = \`
        attribute vec3 aPos;
        attribute vec3 aNorm;
        attribute vec2 aUv;
        uniform mat4 uProj;
        uniform mat4 uView;
        varying vec3 vNorm;
        varying vec2 vUv;
        void main() {
          vNorm = aNorm;
          vUv = aUv;
          gl_Position = uProj * uView * vec4(aPos, 1.0);
        }
      \`;

      const fsSource = \`
        precision mediump float;
        uniform sampler2D uMap;
        varying vec3 vNorm;
        varying vec2 vUv;
        void main() {
          vec3 n = normalize(vNorm);
          if (!gl_FrontFacing) n = -n;
          vec3 keyDir = normalize(vec3(-3.0, 3.5, 3.2));
          vec3 rimDir = normalize(vec3(3.0, -1.5, 2.0));
          float keyDiff = max(dot(n, keyDir), 0.0);
          float rimDiff = max(dot(n, rimDir), 0.0);
          vec3 texCol = texture2D(uMap, vUv).rgb;
          vec3 light = vec3(0.85) + vec3(1.0, 0.93, 0.87) * (0.95 * keyDiff) + vec3(0.85, 0.02, 0.09) * (0.45 * rimDiff);
          vec3 col = texCol * light;
          gl_FragColor = vec4(col, 1.0);
        }
      \`;

      function compile(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      // 3. Cloth Grid (40x26)
      const BW = 4.4, BH = 2.75;
      const GX = 40, GY = 26;
      const N = (GX + 1) * (GY + 1);
      const cur = new Float32Array(N * 3);
      const prev = new Float32Array(N * 3);
      const rest = new Float32Array(N * 3);
      const norm = new Float32Array(N * 3);
      const uvs = new Float32Array(N * 2);
      const pinned = new Uint8Array(N);

      for (let iy = 0; iy <= GY; iy++) {
        const v = 1 - iy / GY;
        const ay = (0.5 - iy / GY) * BH;
        for (let ix = 0; ix <= GX; ix++) {
          const i = ix + iy * (GX + 1);
          const u = ix / GX;
          const ax = (u - 0.5) * BW;
          cur[i * 3] = prev[i * 3] = rest[i * 3] = ax;
          cur[i * 3 + 1] = prev[i * 3 + 1] = rest[i * 3 + 1] = ay;
          cur[i * 3 + 2] = prev[i * 3 + 2] = rest[i * 3 + 2] = 0;
          norm[i * 3 + 2] = 1;
          uvs[i * 2] = u;
          uvs[i * 2 + 1] = v;
          if (iy === 0) pinned[i] = 1;
        }
      }

      const indices = [];
      for (let iy = 0; iy < GY; iy++) {
        for (let ix = 0; ix < GX; ix++) {
          const a = ix + iy * (GX + 1);
          const b = a + 1;
          const c = a + (GX + 1);
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
      const indexData = new Uint16Array(indices);

      const posBuf = gl.createBuffer();
      const normBuf = gl.createBuffer();
      const uvBuf = gl.createBuffer();
      const idxBuf = gl.createBuffer();

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
      const aUv = gl.getAttribLocation(prog, 'aUv');
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indexData, gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(prog, 'aPos');
      const aNorm = gl.getAttribLocation(prog, 'aNorm');
      const uProj = gl.getUniformLocation(prog, 'uProj');
      const uView = gl.getUniformLocation(prog, 'uView');

      // 4. Verlet Physics
      const idx = (ix, iy) => ix + iy * (GX + 1);
      const restH = BW / GX, restV = BH / GY;
      const GRAV = -3.1, DAMP = 0.985, DT = 0.016;

      function wind(ix, iy, t) {
        const cx = ix / GX, cy = iy / GY;
        const travel = t * 1.7 - cy * 4.2;
        const gust = 0.6 + 0.42 * Math.sin(t * 0.6) + 0.18 * Math.sin(t * 1.9 + 1.3);
        const amp = 4.3 * cy;
        const fz = (Math.sin(travel + cx * 3.3) + 0.5 * Math.sin(travel * 1.7 + cx * 6.0)) * amp * gust;
        const fx = Math.sin(t * 0.9 + cy * 2.2) * 0.6 * cy;
        const fy = -0.4 * cy;
        return [fx, fy, fz];
      }

      function solve(a, b, rl) {
        const ax = cur[a * 3], ay = cur[a * 3 + 1], az = cur[a * 3 + 2];
        const bx = cur[b * 3], by = cur[b * 3 + 1], bz = cur[b * 3 + 2];
        let dx = bx - ax, dy = by - ay, dz = bz - az;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const diff = ((d - rl) / d) * 0.5;
        dx *= diff; dy *= diff; dz *= diff;
        const pa = pinned[a], pb = pinned[b];
        if (!pa && !pb) {
          cur[a * 3] += dx; cur[a * 3 + 1] += dy; cur[a * 3 + 2] += dz;
          cur[b * 3] -= dx; cur[b * 3 + 1] -= dy; cur[b * 3 + 2] -= dz;
        } else if (pa && !pb) {
          cur[b * 3] -= dx * 2; cur[b * 3 + 1] -= dy * 2; cur[b * 3 + 2] -= dz * 2;
        } else if (!pa && pb) {
          cur[a * 3] += dx * 2; cur[a * 3 + 1] += dy * 2; cur[a * 3 + 2] += dz * 2;
        }
      }

      function step(t) {
        for (let iy = 0; iy <= GY; iy++) {
          for (let ix = 0; ix <= GX; ix++) {
            const i = idx(ix, iy);
            if (pinned[i]) continue;
            const [fx, fy, fz] = wind(ix, iy, t);
            for (let k = 0; k < 3; k++) {
              const j = i * 3 + k;
              const a = k === 0 ? fx : k === 1 ? fy + GRAV : fz;
              const v = (cur[j] - prev[j]) * DAMP;
              prev[j] = cur[j];
              cur[j] = cur[j] + v + a * DT * DT;
            }
          }
        }
        for (let it = 0; it < 3; it++) {
          for (let iy = 0; iy <= GY; iy++) {
            for (let ix = 0; ix < GX; ix++) solve(idx(ix, iy), idx(ix + 1, iy), restH);
          }
          for (let iy = 0; iy < GY; iy++) {
            for (let ix = 0; ix <= GX; ix++) solve(idx(ix, iy), idx(ix, iy + 1), restV);
          }
        }
        for (let ix = 0; ix <= GX; ix++) {
          cur[ix * 3] = rest[ix * 3]; cur[ix * 3 + 1] = rest[ix * 3 + 1]; cur[ix * 3 + 2] = rest[ix * 3 + 2];
          prev[ix * 3] = rest[ix * 3]; prev[ix * 3 + 1] = rest[ix * 3 + 1]; prev[ix * 3 + 2] = rest[ix * 3 + 2];
        }
      }

      function computeNormals() {
        norm.fill(0);
        for (let i = 0; i < indexData.length; i += 3) {
          const a = indexData[i] * 3, b = indexData[i + 1] * 3, c = indexData[i + 2] * 3;
          const ux = cur[b] - cur[a], uy = cur[b + 1] - cur[a + 1], uz = cur[b + 2] - cur[a + 2];
          const vx = cur[c] - cur[a], vy = cur[c + 1] - cur[a + 1], vz = cur[c + 2] - cur[a + 2];
          const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          norm[a] += nx; norm[a + 1] += ny; norm[a + 2] += nz;
          norm[b] += nx; norm[b + 1] += ny; norm[b + 2] += nz;
          norm[c] += nx; norm[c + 1] += ny; norm[c + 2] += nz;
        }
        for (let i = 0; i < N; i++) {
          const j = i * 3;
          const len = Math.sqrt(norm[j] * norm[j] + norm[j + 1] * norm[j + 1] + norm[j + 2] * norm[j + 2]) || 1;
          norm[j] /= len; norm[j + 1] /= len; norm[j + 2] /= len;
        }
      }

      // 5. Camera & Viewport
      let lastW = 0, lastH = 0;
      function fit() {
        const rect = canvas.getBoundingClientRect();
        const w = Math.round(rect.width) || window.innerWidth || 340;
        const h = Math.round(rect.height) || window.innerHeight || 230;
        if (w <= 10 || h <= 10 || (w === lastW && h === lastH)) return;
        lastW = w;
        lastH = h;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);

        const aspect = w / h;
        const fov = (42 * Math.PI) / 180;
        const f = 1 / Math.tan(fov / 2);
        const near = 0.1, far = 100;
        const nf = 1 / (near - far);
        const proj = new Float32Array([
          f / aspect, 0, 0, 0,
          0, f, 0, 0,
          0, 0, (far + near) * nf, -1,
          0, 0, 2 * far * near * nf, 0,
        ]);
        gl.uniformMatrix4fv(uProj, false, proj);

        const vFit = (BH / 2) / Math.tan(fov / 2);
        const hFit = (BW / 2) / Math.tan(fov / 2) / aspect;
        const camZ = Math.max(vFit, hFit) * 1.04;
        const view = new Float32Array([
          1, 0, 0, 0,
          0, 1, 0, 0,
          0, 0, 1, 0,
          0, 0.08, -camZ, 1,
        ]);
        gl.uniformMatrix4fv(uView, false, view);
      }

      function render() {
        fit();
        computeNormals();

        gl.enable(gl.DEPTH_TEST);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, cur, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
        gl.bufferData(gl.ARRAY_BUFFER, norm, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aNorm);
        gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

        gl.drawElements(gl.TRIANGLES, indexData.length, gl.UNSIGNED_SHORT, 0);
      }

      window.addEventListener('resize', fit);
      if (window.ResizeObserver) new ResizeObserver(fit).observe(canvas);
      fit();

      let t = 40 * DT;
      let raf = 0;
      let running = false;

      function loop() {
        if (!running) return;
        t += DT;
        step(t);
        render();
        raf = requestAnimationFrame(loop);
      }

      function start() { if (!running) { running = true; raf = requestAnimationFrame(loop); } }
      function stop() { running = false; cancelAnimationFrame(raf); }

      if (reduce) {
        for (let s = 0; s < 220; s++) step(s * DT);
        render();
      } else {
        for (let s = 0; s < 40; s++) step(s * DT);
        render();
        start();
        document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
      }
    })();
  </script>
</body>
</html>`;

export function KineticClothFlag() {
  return (
    <View style={styles.wrap}>
      {Platform.OS === 'web' ? (
        <iframe
          title="RIDEREX Kinetic Cloth"
          srcDoc={CLOTH_HTML}
          sandbox="allow-scripts"
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: 'transparent' }}
        />
      ) : (
        <NativeWebView
          source={{ html: CLOTH_HTML }}
          style={styles.webView}
          scrollEnabled={false}
          javaScriptEnabled
          originWhitelist={['*']}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    height: 230,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
