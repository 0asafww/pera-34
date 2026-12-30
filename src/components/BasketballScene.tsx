import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Procedural PBR basketball for the hero.
 *
 * - No external model or texture download: the leather colour, pebble bump and
 *   roughness maps are painted on canvases at runtime (fast, zero licence risk).
 * - Loaded lazily by Hero only after the preloader, and only when WebGL exists.
 * - Pauses when off-screen or when the tab is hidden. Disposes every GPU resource.
 */
export default function BasketballScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !coarse,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      container.dataset.webgl = 'unsupported';
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !coarse;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'ball-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.12, 5.4);

    // --- Procedural leather textures -------------------------------------------------
    const makeCanvas = (w: number, h: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      return canvas;
    };

    let seed = 3407;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const drawSeams = (ctx: CanvasRenderingContext2D, w: number, h: number, color: string, width: number) => {
      const sx = w / 1024;
      const sy = h / 512;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      const h2 = h / 2;
      // Equator
      ctx.beginPath();
      ctx.moveTo(0, h2);
      ctx.lineTo(w, h2);
      ctx.stroke();
      // Two perpendicular meridians
      [256, 768].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x * sx, 0);
        ctx.lineTo(x * sx, h);
        ctx.stroke();
      });
      // Wrap seam at u = 0
      ctx.beginPath();
      ctx.moveTo(1, 0);
      ctx.lineTo(1, h);
      ctx.stroke();
      // Two curved side ribs
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(160 * sx, h2 + side * 150 * sy);
        ctx.bezierCurveTo(340 * sx, h2 + side * 22 * sy, 684 * sx, h2 + side * 22 * sy, 864 * sx, h2 + side * 150 * sy);
        ctx.stroke();
      });
    };

    const colorCanvas = makeCanvas(1024, 512);
    const cctx = colorCanvas.getContext('2d')!;
    // Warm orange leather base with a subtle vertical tone shift.
    const base = cctx.createLinearGradient(0, 0, 0, 512);
    base.addColorStop(0, '#b4571c');
    base.addColorStop(0.5, '#c4671f');
    base.addColorStop(1, '#9e4a16');
    cctx.fillStyle = base;
    cctx.fillRect(0, 0, 1024, 512);
    // Pebble grain: thousands of tiny light and dark dots.
    for (let i = 0; i < 14000; i += 1) {
      const x = rand() * 1024;
      const y = rand() * 512;
      const light = rand() > 0.45;
      cctx.fillStyle = light ? `rgba(255, 196, 130, ${0.05 + rand() * 0.12})` : `rgba(60, 24, 6, ${0.05 + rand() * 0.12})`;
      cctx.beginPath();
      cctx.arc(x, y, 0.6 + rand() * 1.3, 0, Math.PI * 2);
      cctx.fill();
    }
    // Seams with a soft highlight next to the dark channel.
    drawSeams(cctx, 1024, 512, 'rgba(255, 180, 120, 0.16)', 16);
    drawSeams(cctx, 1024, 512, '#160d08', 9);
    drawSeams(cctx, 1024, 512, 'rgba(0,0,0,0.55)', 3);
    const colorMap = new THREE.CanvasTexture(colorCanvas);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.wrapS = THREE.RepeatWrapping;
    colorMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const grainCanvas = makeCanvas(512, 256);
    const gctx = grainCanvas.getContext('2d')!;
    gctx.fillStyle = '#8c8c8c';
    gctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 9000; i += 1) {
      const x = rand() * 512;
      const y = rand() * 256;
      const v = rand() > 0.5 ? 200 + Math.floor(rand() * 55) : 70 + Math.floor(rand() * 40);
      gctx.fillStyle = `rgba(${v},${v},${v},0.55)`;
      gctx.fillRect(x, y, 1.4, 1.4);
    }
    drawSeams(gctx, 512, 256, '#202020', 7);
    const grainMap = new THREE.CanvasTexture(grainCanvas);
    grainMap.wrapS = THREE.RepeatWrapping;
    const bumpMap = grainMap.clone();
    bumpMap.needsUpdate = true;

    // --- Environment reflections ----------------------------------------------------
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = new RoomEnvironment();
    const envTarget = pmrem.fromScene(environment, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;

    // --- Ball -----------------------------------------------------------------------
    const geometry = new THREE.SphereGeometry(1, coarse ? 64 : 112, coarse ? 64 : 112);
    const material = new THREE.MeshPhysicalMaterial({
      map: colorMap,
      bumpMap,
      bumpScale: 2.4,
      roughnessMap: grainMap,
      roughness: 0.72,
      metalness: 0,
      clearcoat: 0.16,
      clearcoatRoughness: 0.55,
      envMapIntensity: 0.7,
      sheen: 0.25,
      sheenColor: new THREE.Color('#ffb066'),
      sheenRoughness: 0.7,
    });
    const ball = new THREE.Mesh(geometry, material);
    ball.castShadow = true;
    ball.rotation.set(-0.35, 0.6, 0.2);
    // Real basketball: 24 cm diameter. Slightly larger than life on screen for drama,
    // but keep proportions consistent with the camera distance.
    ball.scale.setScalar(1.02);

    const rig = new THREE.Group();
    rig.add(ball);
    scene.add(rig);

    // Contact shadow plane under the ball (desktop only, cheap).
    const shadowGeometry = new THREE.CircleGeometry(1.4, 48);
    const shadowMaterial = new THREE.ShadowMaterial({ opacity: 0.42 });
    const shadowCatcher = new THREE.Mesh(shadowGeometry, shadowMaterial);
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = -1.5;
    shadowCatcher.receiveShadow = true;
    if (!coarse) scene.add(shadowCatcher);

    // --- Lights ---------------------------------------------------------------------
    const key = new THREE.DirectionalLight('#fff1dc', 3.1);
    key.position.set(-2.6, 3.4, 4.2);
    key.castShadow = !coarse;
    if (!coarse) {
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 12;
      key.shadow.camera.left = -2;
      key.shadow.camera.right = 2;
      key.shadow.camera.top = 2;
      key.shadow.camera.bottom = -2;
      key.shadow.bias = -0.001;
    }
    scene.add(key);

    const rim = new THREE.PointLight('#c8ff36', coarse ? 8 : 14, 14, 2);
    rim.position.set(2.4, 1.0, -2.2);
    scene.add(rim);

    const fill = new THREE.DirectionalLight('#6d7c95', 0.65);
    fill.position.set(2.8, -1.6, 3.2);
    scene.add(fill);

    // --- Interaction state ----------------------------------------------------------
    const pointer = { x: 0, y: 0 };
    const smooth = { x: 0, y: 0 };
    let scrollY = window.scrollY;
    let lastScroll = scrollY;
    let spinX = 0.16;
    let spinY = 0.24;
    let lastTime = performance.now();
    let visible = true;
    let raf = 0;
    let disposed = false;

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const resize = () => {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      const dprCap = coarse ? 1.25 : 1.8;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const renderFrame = (time: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(renderFrame);
      if (!visible || document.hidden) {
        lastTime = time;
        return;
      }
      const dt = Math.min(0.05, (time - lastTime) / 1000);
      lastTime = time;

      if (!reduce) {
        // Scroll adds angular momentum, then settles back to a calm idle spin.
        const delta = scrollY - lastScroll;
        lastScroll = scrollY;
        spinY += delta * 0.0022;
        spinX += delta * 0.0007;
        const idleX = 0.14;
        const idleY = 0.22;
        spinX += (idleX - spinX * 0.02) * dt;
        spinY += (idleY - spinY * 0.02) * dt;
      }

      smooth.x += (pointer.x - smooth.x) * Math.min(1, dt * 3.2);
      smooth.y += (pointer.y - smooth.y) * Math.min(1, dt * 3.2);

      const scrollProgress = Math.min(1, scrollY / Math.max(1, window.innerHeight));
      // Camera: mouse parallax + subtle scroll dolly-out.
      camera.position.x = smooth.x * 0.55;
      camera.position.y = 0.12 - smooth.y * 0.32 - scrollProgress * 0.35;
      camera.position.z = 5.4 + scrollProgress * 0.85;
      camera.lookAt(0, -scrollProgress * 0.1, 0);

      if (!reduce) {
        ball.rotation.y += spinY * dt * 1.1;
        ball.rotation.x += spinX * dt * 1.1;
        // Gentle float + mouse tilt on the rig.
        rig.position.y = Math.sin(time * 0.0006) * 0.07;
        rig.rotation.y = smooth.x * 0.26;
        rig.rotation.x = smooth.y * 0.16;
        ball.rotation.z = Math.sin(time * 0.0004) * 0.06 + 0.2;
      }

      renderer.render(scene, camera);
    };

    const start = () => {
      if (raf) return;
      lastTime = performance.now();
      raf = requestAnimationFrame(renderFrame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (!visible) stop();
          else if (!document.hidden) start();
        },
        { threshold: 0.01 },
      );
      io.observe(container);
    }

    // First paint: render once even in reduced-motion mode (static hero ball).
    renderer.render(scene, camera);
    if (!reduce) start();
    container.dataset.webgl = 'ready';

    return () => {
      disposed = true;
      stop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      geometry.dispose();
      material.dispose();
      shadowGeometry.dispose();
      shadowMaterial.dispose();
      colorMap.dispose();
      grainMap.dispose();
      bumpMap.dispose();
      envTarget.dispose();
      environment.dispose?.();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="hero__ball" ref={host} aria-hidden="true" />;
}
