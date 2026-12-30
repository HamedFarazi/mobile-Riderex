import { ComponentType } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView, type WebViewProps } from 'react-native-webview';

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
      overflow: hidden;
      background: transparent;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
</head>
<body>
  <canvas id="cloth"></canvas>
  <script>
    (() => {
      const canvas = document.getElementById('cloth');
      if (!window.THREE || !canvas) return;

      const W = 1280, H = 760;
      const texCanvas = document.createElement('canvas');
      texCanvas.width = W;
      texCanvas.height = H;
      const ctx = texCanvas.getContext('2d');

      function drawFlagTexture() {
        if (!ctx) return;
        // Deep carbon base
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#0B0D13');
        bg.addColorStop(0.5, '#151A24');
        bg.addColorStop(1, '#090B10');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Subtle woven fabric grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 16) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (let y = 0; y < H; y += 16) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }

        // Crimson diagonal Riderex slash
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(W * 0.62, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H);
        ctx.lineTo(W * 0.36, H);
        ctx.closePath();
        const slash = ctx.createLinearGradient(W * 0.36, 0, W, H);
        slash.addColorStop(0, 'rgba(217, 4, 22, 0.85)');
        slash.addColorStop(1, 'rgba(130, 2, 12, 0.92)');
        ctx.fillStyle = slash;
        ctx.fill();
        ctx.restore();

        // Thin bright accent stripe
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(W * 0.60, 0);
        ctx.lineTo(W * 0.34, H);
        ctx.stroke();
        ctx.restore();

        // RIDEREX emblem text
        ctx.save();
        ctx.font = 'italic 900 156px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = 24;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('RIDEREX', W / 2, H / 2 - 22);

        ctx.font = '700 32px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
        ctx.fillText('RIDE WITH CONFIDENCE.', W / 2, H / 2 + 88);
        ctx.restore();

        // Border frame on cloth
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 10;
        ctx.strokeRect(18, 18, W - 36, H - 36);
      }

      drawFlagTexture();

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 100);
      camera.position.set(0, 0, 6.2);

      const ambient = new THREE.AmbientLight(0xffffff, 0.75);
      scene.add(ambient);
      const dirLight = new THREE.DirectionalLight(0xffffff, 1.05);
      dirLight.position.set(2.5, 3.2, 4);
      scene.add(dirLight);

      const texture = new THREE.CanvasTexture(texCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;

      const geo = new THREE.PlaneGeometry(5.6, 3.3, 44, 28);
      const basePos = geo.attributes.position.array.slice();
      const mat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.55,
        metalness: 0.1,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.y = -0.14;
      mesh.rotation.x = 0.05;
      scene.add(mesh);

      function resize() {
        const w = canvas.clientWidth || window.innerWidth || 340;
        const h = canvas.clientHeight || window.innerHeight || 200;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      window.addEventListener('resize', resize);
      resize();

      const clock = new THREE.Clock();
      function animate() {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const bx = basePos[i * 3];
          const by = basePos[i * 3 + 1];
          const pinFactor = Math.max(0, (bx + 2.8) / 5.6);
          const wave1 = Math.sin(bx * 1.9 - t * 2.8) * 0.24;
          const wave2 = Math.cos(by * 2.3 - t * 2.1) * 0.09;
          pos.setZ(i, (wave1 + wave2) * (0.25 + 0.75 * pinFactor));
        }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
        renderer.render(scene, camera);
      }
      animate();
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
    height: 190,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
