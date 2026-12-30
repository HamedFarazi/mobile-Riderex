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
  <script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
</head>
<body>
  <canvas id="cloth"></canvas>
  <script>
    (() => {
      const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
      const canvas = document.getElementById('cloth');
      if (!window.THREE || !canvas) return;

      const W = 1280, H = 800;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const x = c.getContext('2d', { willReadFrequently: true });

      let bannerReady = false;
      const bannerImg = new Image();
      bannerImg.crossOrigin = 'anonymous';
      bannerImg.onload = () => {
        bannerReady = true;
        drawClothTexture();
        if (tex) tex.needsUpdate = true;
      };
      bannerImg.src = ${JSON.stringify(KINETIC_CLOTH_BANNER_DATA_URI)};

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

        // Inner corner brackets
        const cornerLen = 35;
        x.strokeStyle = '#D90416';
        x.lineWidth = 3;
        x.beginPath(); x.moveTo(30, 30 + cornerLen); x.lineTo(30, 30); x.lineTo(30 + cornerLen, 30); x.stroke();
        x.beginPath(); x.moveTo(W - 30 - cornerLen, 30); x.lineTo(W - 30, 30); x.lineTo(W - 30, 30 + cornerLen); x.stroke();
        x.beginPath(); x.moveTo(30, H - 30 - cornerLen); x.lineTo(30, H - 30); x.lineTo(30 + cornerLen, H - 30); x.stroke();
        x.beginPath(); x.moveTo(W - 30 - cornerLen, H - 30); x.lineTo(W - 30, H - 30); x.lineTo(W - 30, H - 30 - cornerLen); x.stroke();

        // Weave overlay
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

        // Fabric slub noise
        const id = x.getImageData(0, 0, W, H), d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const n = (Math.random() * 2 - 1) * 4;
          d[i] += n; d[i + 1] += n; d[i + 2] += n;
        }
        x.putImageData(id, 0, 0);
      }

      drawClothTexture();
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      tex.colorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      let camera;

      const BW = 4.4, BH = 2.75;
      const GX = 40, GY = 26;
      const geo = new THREE.PlaneGeometry(BW, BH, GX, GY);
      const mat = new THREE.MeshPhongMaterial({
        map: tex,
        side: THREE.DoubleSide,
        shininess: 6,
        specular: 0x161c22,
        color: 0xffffff,
      });
      const mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);

      // Lighting
      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const key = new THREE.DirectionalLight(0xffeedd, 0.95);
      key.position.set(-3, 3.5, 3.2);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xd90416, 0.45);
      rim.position.set(3, -1.5, 2.0);
      scene.add(rim);

      // Verlet Physics
      const pos = geo.attributes.position;
      const N = (GX + 1) * (GY + 1);
      const cur = new Float32Array(N * 3), prev = new Float32Array(N * 3), rest = new Float32Array(N * 3);
      const pinned = new Uint8Array(N);

      for (let i = 0; i < N; i++) {
        const ax = pos.getX(i), ay = pos.getY(i), az = 0;
        cur[i * 3] = prev[i * 3] = rest[i * 3] = ax;
        cur[i * 3 + 1] = prev[i * 3 + 1] = rest[i * 3 + 1] = ay;
        cur[i * 3 + 2] = prev[i * 3 + 2] = rest[i * 3 + 2] = az;
      }

      for (let ix = 0; ix <= GX; ix++) { pinned[ix] = 1; }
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
            for (let ix = 0; ix < GX; ix++) { solve(idx(ix, iy), idx(ix + 1, iy), restH); }
          }
          for (let iy = 0; iy < GY; iy++) {
            for (let ix = 0; ix <= GX; ix++) { solve(idx(ix, iy), idx(ix, iy + 1), restV); }
          }
        }

        for (let ix = 0; ix <= GX; ix++) {
          const i = ix;
          cur[i * 3] = rest[i * 3]; cur[i * 3 + 1] = rest[i * 3 + 1]; cur[i * 3 + 2] = rest[i * 3 + 2];
          prev[i * 3] = rest[i * 3]; prev[i * 3 + 1] = rest[i * 3 + 1]; prev[i * 3 + 2] = rest[i * 3 + 2];
        }
      }

      function commit() {
        for (let i = 0; i < N; i++) { pos.setXYZ(i, cur[i * 3], cur[i * 3 + 1], cur[i * 3 + 2]); }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
      }

      let lastW = 0, lastH = 0;

      function fit() {
        const rect = canvas.getBoundingClientRect();
        const w = Math.round(rect.width) || window.innerWidth || document.documentElement.clientWidth || 340;
        const h = Math.round(rect.height) || window.innerHeight || document.documentElement.clientHeight || 220;
        if (w <= 10 || h <= 10) return;
        if (w === lastW && h === lastH && camera) return;
        lastW = w;
        lastH = h;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        const aspect = w / h;
        camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 100);
        const vFit = (BH / 2) / Math.tan((42 * Math.PI) / 360);
        const hFit = (BW / 2) / Math.tan((42 * Math.PI) / 360) / aspect;
        camera.position.set(0, -0.08, Math.max(vFit, hFit) * 1.04);
        camera.lookAt(0, -0.08, 0);
      }

      window.addEventListener('resize', fit);
      window.addEventListener('load', fit);
      if (window.ResizeObserver) {
        new ResizeObserver(() => fit()).observe(canvas);
      }
      fit();
      setTimeout(fit, 60);
      setTimeout(fit, 250);

      let t = 0;
      let raf = 0;
      let running = false;

      function loop() {
        if (!running) return;
        fit();
        t += DT;
        step(t);
        commit();
        if (camera) renderer.render(scene, camera);
        raf = requestAnimationFrame(loop);
      }

      function start() { if (running) return; running = true; raf = requestAnimationFrame(loop); }
      function stop() { running = false; cancelAnimationFrame(raf); }

      if (reduce) {
        for (let s = 0; s < 220; s++) step(s * DT);
        commit();
        if (camera) renderer.render(scene, camera);
      } else {
        for (let s = 0; s < 40; s++) step(s * DT);
        t = 40 * DT;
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
