import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowRight, Star } from 'lucide-react';
import { RouteView } from '../types';

interface BridgeHero3DProps {
  averageRating: number;
  reviewCount: number;
  onNavigate: (view: RouteView) => void;
  onScrollToReviews: () => void;
}

// Geographic coordinates (lat/lon in degrees) for Reston, VA & Lahore, PK
const RESTON_COORDS = { lat: 38.9586, lon: -77.357 };
const LAHORE_COORDS = { lat: 31.5204, lon: 74.3587 };

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

function createElevatedArc(
  start: THREE.Vector3,
  end: THREE.Vector3,
  altitude: number,
  segments = 96
): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  const startLen = start.length();
  const baseMid = new THREE.Vector3().addVectors(start, end).normalize();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = new THREE.Vector3().lerpVectors(start, end, t).normalize();
    // Smooth parabolic lift peaking at t = 0.5
    const lift = Math.sin(t * Math.PI) * altitude;
    p.multiplyScalar(startLen + lift);
    // Subtle lateral arch separation for companion telemetry curve
    if (i > 0 && i < segments) {
      p.addScaledVector(baseMid, Math.sin(t * Math.PI) * 0.02);
    }
    points.push(p);
  }
  return new THREE.CatmullRomCurve3(points);
}

function createPulseTexture(innerHex: string, outerRgba: string): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.28, innerHex);
    grad.addColorStop(0.65, outerRgba);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const BridgeHero3D: React.FC<BridgeHero3DProps> = ({
  averageRating,
  reviewCount,
  onNavigate,
  onScrollToReviews,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const bgDustLayerRef = useRef<HTMLDivElement | null>(null);
  const pillRestonRef = useRef<HTMLDivElement | null>(null);
  const pillLahoreRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState<boolean>(false);

  useEffect(() => {
    const container = mountRef.current;
    const section = sectionRef.current;
    if (!container || !section) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const disposables: Array<{ dispose: () => void }> = [];

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 11.2);

    // Master globe pivot positioned off-center right on desktop, centered subtly on mobile
    const globeAnchor = new THREE.Group();
    const globePivot = new THREE.Group();
    globeAnchor.add(globePivot);
    scene.add(globeAnchor);

    const isNarrowViewport = (w: number) => w < 1024;
    const applyLayoutOffset = (w: number) => {
      if (isNarrowViewport(w)) {
        globeAnchor.position.set(0.3, -0.35, -1.2);
        globeAnchor.scale.setScalar(0.84);
      } else {
        globeAnchor.position.set(2.85, -0.05, 0);
        globeAnchor.scale.setScalar(1.0);
      }
    };
    applyLayoutOffset(width);

    const GLOBE_RADIUS = 2.65;

    // ---------------------------------------------------------
    // 1. Subtle inner atmospheric glow core (Fresnel rim shader)
    // ---------------------------------------------------------
    const coreGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 0.96, 48, 48);
    const coreMat = new THREE.ShaderMaterial({
      uniforms: {
        uColorInner: { value: new THREE.Color('#061A12') },
        uColorRim: { value: new THREE.Color('#00FF66') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorInner;
        uniform vec3 uColorRim;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.1);
          vec3 col = mix(uColorInner, uColorRim, fresnel * 0.42);
          float alpha = 0.22 + fresnel * 0.34;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globePivot.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    // ---------------------------------------------------------
    // 2. Ultra-fine Fibonacci Particle Globe (~4,200 points)
    // ---------------------------------------------------------
    const PARTICLE_COUNT = 4200;
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const seeds = new Float32Array(PARTICLE_COUNT);

    const emerald = new THREE.Color('#00FF66');
    const coolWhite = new THREE.Color('#DCE7E2');
    const cyanHint = new THREE.Color('#00E5FF');
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const y = 1 - (i / (PARTICLE_COUNT - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;

      // Slight organic wave clustering for sleek planetary texture
      const latBand = Math.sin(y * 14.0) * Math.cos(theta * 5.0);
      const radialJitter = 1.0 + (latBand > 0.35 ? 0.012 : -0.004);
      const rad = GLOBE_RADIUS * radialJitter;

      const x = Math.cos(theta) * rAtY * rad;
      const z = Math.sin(theta) * rAtY * rad;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y * rad;
      positions[i * 3 + 2] = z;

      // Deterministic pseudo-random distribution
      const hash = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const col = new THREE.Color();
      if (hash < 0.56) {
        col.copy(emerald).multiplyScalar(0.75 + hash * 0.45);
        sizes[i] = 1.9 + hash * 1.4;
      } else if (hash < 0.91) {
        col.copy(coolWhite).multiplyScalar(0.55 + (hash - 0.56) * 0.65);
        sizes[i] = 1.35 + (hash - 0.56) * 1.1;
      } else {
        col.copy(cyanHint).multiplyScalar(0.85);
        sizes[i] = 2.4 + (hash - 0.91) * 8.0;
      }
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
      seeds[i] = hash * Math.PI * 2;
    }

    const globePtsGeo = new THREE.BufferGeometry();
    globePtsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    globePtsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    globePtsGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    globePtsGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const globePtsMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aSeed;
        varying vec3 vColor;
        varying float vDepthAlpha;
        uniform float uTime;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float pulse = 0.85 + 0.15 * sin(uTime * 1.3 + aSeed * 3.0);
          // Fade particles smoothly toward the far hemisphere
          vec3 worldNormal = normalize(normalMatrix * normalize(position));
          vDepthAlpha = smoothstep(-0.65, 0.72, worldNormal.z) * 0.88 + 0.12;
          gl_PointSize = aSize * pulse * uPixelRatio * (11.5 / max(1.0, -mvPos.z));
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vDepthAlpha;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float dist = length(c);
          if (dist > 0.5) discard;
          float soft = 1.0 - smoothstep(0.1, 0.5, dist);
          gl_FragColor = vec4(vColor, soft * vDepthAlpha * 0.78);
        }
      `,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
    });
    const globePoints = new THREE.Points(globePtsGeo, globePtsMat);
    globePivot.add(globePoints);
    disposables.push(globePtsGeo, globePtsMat);

    // ---------------------------------------------------------
    // 3. Minimal wireframe latitude meridians & outer orbital rings
    // ---------------------------------------------------------
    const wireframeMat = new THREE.LineBasicMaterial({
      color: '#00FF66',
      transparent: true,
      opacity: 0.085,
      depthWrite: false,
    });
    disposables.push(wireframeMat);

    const buildOrbitRing = (radius: number, segments = 128) => {
      const ringPts: THREE.Vector3[] = [];
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(ringPts);
      disposables.push(geo);
      return geo;
    };

    // Subtle internal latitude rings
    [-0.5, 0, 0.5].forEach((latRatio) => {
      const ringGeo = buildOrbitRing(GLOBE_RADIUS * Math.sqrt(1 - latRatio * latRatio), 96);
      const line = new THREE.LineLoop(ringGeo, wireframeMat);
      line.position.y = GLOBE_RADIUS * latRatio;
      globePivot.add(line);
    });

    // Sleek tilted orbital telemetry rings
    const outerRing1Mat = new THREE.LineBasicMaterial({
      color: '#00FF66',
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const outerRing2Mat = new THREE.LineBasicMaterial({
      color: '#00E5FF',
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    disposables.push(outerRing1Mat, outerRing2Mat);

    const outerRing1 = new THREE.LineLoop(buildOrbitRing(GLOBE_RADIUS * 1.18, 128), outerRing1Mat);
    outerRing1.rotation.set(Math.PI * 0.14, 0, Math.PI * 0.11);
    globePivot.add(outerRing1);

    const outerRing2 = new THREE.LineLoop(buildOrbitRing(GLOBE_RADIUS * 1.29, 128), outerRing2Mat);
    outerRing2.rotation.set(-Math.PI * 0.21, 0, -Math.PI * 0.08);
    globePivot.add(outerRing2);

    // ---------------------------------------------------------
    // 4. Reston, VA <-> Lahore, PK glowing curved data arcs
    // ---------------------------------------------------------
    const restonPos = latLonToVec3(RESTON_COORDS.lat, RESTON_COORDS.lon, GLOBE_RADIUS);
    const lahorePos = latLonToVec3(LAHORE_COORDS.lat, LAHORE_COORDS.lon, GLOBE_RADIUS);

    // Orient globe initially so the Reston–Lahore arc faces the viewer gracefully
    const midDir = new THREE.Vector3().addVectors(restonPos, lahorePos).normalize();
    const baseYaw = -Math.atan2(midDir.x, midDir.z);
    globePivot.rotation.y = baseYaw - 0.18;
    globePivot.rotation.x = 0.24;

    const arcCurve1 = createElevatedArc(restonPos, lahorePos, 1.05, 96);
    const arcCurve2 = createElevatedArc(restonPos, lahorePos, 0.56, 96);

    const arcGeo1 = new THREE.TubeGeometry(arcCurve1, 96, 0.015, 8, false);
    const arcMat1 = new THREE.MeshBasicMaterial({
      color: '#00FF66',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const arcMesh1 = new THREE.Mesh(arcGeo1, arcMat1);
    globePivot.add(arcMesh1);

    const arcGeo2 = new THREE.TubeGeometry(arcCurve2, 96, 0.012, 8, false);
    const arcMat2 = new THREE.MeshBasicMaterial({
      color: '#00E5FF',
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const arcMesh2 = new THREE.Mesh(arcGeo2, arcMat2);
    globePivot.add(arcMesh2);
    disposables.push(arcGeo1, arcMat1, arcGeo2, arcMat2);

    // Glowing anchor dots at Reston, VA & Lahore, PK
    const emeraldGlowTex = createPulseTexture('#00FF66', 'rgba(0,255,102,0.18)');
    const cyanGlowTex = createPulseTexture('#00E5FF', 'rgba(0,229,255,0.18)');
    disposables.push(emeraldGlowTex, cyanGlowTex);

    const makeAnchorNode = (pos: THREE.Vector3, tex: THREE.CanvasTexture, colorHex: string) => {
      const spriteMat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.copy(pos);
      sprite.scale.set(0.56, 0.56, 1);

      const corePinGeo = new THREE.SphereGeometry(0.055, 16, 16);
      const corePinMat = new THREE.MeshBasicMaterial({ color: colorHex });
      const pin = new THREE.Mesh(corePinGeo, corePinMat);
      pin.position.copy(pos);

      globePivot.add(sprite, pin);
      disposables.push(spriteMat, corePinGeo, corePinMat);
      return { sprite };
    };

    const restonNode = makeAnchorNode(restonPos, emeraldGlowTex, '#00FF66');
    const lahoreNode = makeAnchorNode(lahorePos, cyanGlowTex, '#00E5FF');

    // Moving light pulses along both curved arcs
    const pulseCount = 4;
    const pulseSprites: Array<{
      sprite: THREE.Sprite;
      curve: THREE.CatmullRomCurve3;
      speed: number;
      offset: number;
      direction: 1 | -1;
    }> = [];

    for (let i = 0; i < pulseCount; i++) {
      const isPrimary = i < 2;
      const mat = new THREE.SpriteMaterial({
        map: isPrimary ? emeraldGlowTex : cyanGlowTex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(isPrimary ? 0.42 : 0.34, isPrimary ? 0.42 : 0.34, 1);
      globePivot.add(sprite);
      disposables.push(mat);

      pulseSprites.push({
        sprite,
        curve: isPrimary ? arcCurve1 : arcCurve2,
        speed: isPrimary ? 0.22 : 0.17,
        offset: (i % 2) * 0.5,
        direction: isPrimary ? 1 : -1,
      });
    }

    // ---------------------------------------------------------
    // 5. Sparse atmospheric code-dust starfield
    // ---------------------------------------------------------
    const DUST_COUNT = 240;
    const dustPos = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      const r1 = (Math.sin(i * 91.7) * 43758.5453) % 1;
      const r2 = (Math.sin(i * 47.3) * 12345.6789) % 1;
      const r3 = (Math.sin(i * 19.1) * 98765.4321) % 1;
      dustPos[i * 3] = (r1 - 0.5) * 26;
      dustPos[i * 3 + 1] = (r2 - 0.5) * 14;
      dustPos[i * 3 + 2] = -12 + Math.abs(r3) * 14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: '#9EE8BE',
      size: 0.045,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);
    disposables.push(dustGeo, dustMat);

    // ---------------------------------------------------------
    // 6. Damped Mouse & Scroll Parallax Loop + Visibility Gating
    // ---------------------------------------------------------
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;
    let targetScrollRatio = 0;
    let currentScrollRatio = 0;
    let inView = true;
    let tabVisible = !document.hidden;
    let rafId = 0;
    const clock = new THREE.Clock();
    const tmpPoint = new THREE.Vector3();

    const handlePointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleScroll = () => {
      const vh = window.innerHeight || 800;
      targetScrollRatio = Math.max(0, Math.min(1.4, window.scrollY / vh));
    };

    const handleResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      applyLayoutOffset(w);
      if (prefersReduced) renderSingleFrame(0);
    };

    const renderSingleFrame = (elapsed: number) => {
      globePtsMat.uniforms.uTime.value = elapsed;

      // Update moving light pulses along arcs
      for (const p of pulseSprites) {
        const rawT = (elapsed * p.speed + p.offset) % 1;
        const t = p.direction === 1 ? rawT : 1 - rawT;
        p.curve.getPointAt(t, tmpPoint);
        p.sprite.position.copy(tmpPoint);
        const fade = Math.sin(rawT * Math.PI);
        (p.sprite.material as THREE.SpriteMaterial).opacity = 0.35 + fade * 0.65;
      }

      // Soft node beacon breathing
      const beat1 = 0.52 + 0.08 * Math.sin(elapsed * 2.2);
      const beat2 = 0.52 + 0.08 * Math.cos(elapsed * 2.0);
      restonNode.sprite.scale.set(beat1, beat1, 1);
      lahoreNode.sprite.scale.set(beat2, beat2, 1);

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !inView || !tabVisible || prefersReduced) {
        rafId = 0;
        return;
      }
      const elapsed = clock.getElapsedTime();

      // Silky exponential damping on cursor and scroll parallax
      currentMouseX += (targetMouseX - currentMouseX) * 0.045;
      currentMouseY += (targetMouseY - currentMouseY) * 0.045;
      currentScrollRatio += (targetScrollRatio - currentScrollRatio) * 0.06;

      // Gentle autonomous orbital rotation + cursor tilt
      globePivot.rotation.y =
        baseYaw - 0.18 + elapsed * 0.065 + currentMouseX * 0.24;
      globePivot.rotation.x = 0.24 + currentMouseY * 0.13 + currentScrollRatio * 0.12;

      // Counter-drift orbital telemetry rings
      outerRing1.rotation.z = Math.PI * 0.11 + elapsed * 0.03;
      outerRing2.rotation.z = -Math.PI * 0.08 - elapsed * 0.022;

      // Vertical scroll lowers and subtly zooms the globe for cinematic depth
      const w = container.clientWidth || window.innerWidth;
      const basePosY = isNarrowViewport(w) ? -0.35 : -0.05;
      const baseScale = isNarrowViewport(w) ? 0.84 : 1.0;
      globeAnchor.position.y = basePosY - currentScrollRatio * 1.15;
      globeAnchor.scale.setScalar(baseScale * (1 + currentScrollRatio * 0.14));

      // Layer 1 sparse starfield slow counter-parallax
      dustPoints.rotation.y = currentMouseX * -0.05 + elapsed * 0.008;
      dustPoints.rotation.x = currentMouseY * -0.035;

      // Foreground atmospheric CSS dust & telemetry pills (faster parallax layer)
      if (bgDustLayerRef.current) {
        bgDustLayerRef.current.style.transform = `translate3d(${currentMouseX * -14}px, ${currentMouseY * -10}px, 0)`;
      }
      if (pillRestonRef.current) {
        pillRestonRef.current.style.transform = `translate3d(${currentMouseX * 18}px, ${currentMouseY * 12 - currentScrollRatio * 28}px, 0)`;
      }
      if (pillLahoreRef.current) {
        pillLahoreRef.current.style.transform = `translate3d(${currentMouseX * 24}px, ${currentMouseY * 16 - currentScrollRatio * 42}px, 0)`;
      }

      renderSingleFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!prefersReduced && !rafId && inView && tabVisible && !disposed) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) startLoop();
      },
      { threshold: 0.02 }
    );
    observer.observe(section);

    const handleVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    // Render initial static frame immediately (and stay static for reduced-motion)
    renderSingleFrame(0);
    setWebglReady(true);
    if (!prefersReduced) startLoop();

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#030706]"
      aria-label="Virtual Bridge Connect global orbital network stage"
    >
      {/* Layer 1: Deep atmospheric radial gradient & slow-drifting dust layer */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_72%_48%,#06130E_0%,#040B08_42%,#030706_82%)]"
        aria-hidden="true"
      />
      <div
        ref={bgDustLayerRef}
        className="pointer-events-none absolute inset-0 z-0 opacity-60 will-change-transform"
        aria-hidden="true"
      >
        <div className="absolute right-[12%] top-[18%] h-72 w-72 rounded-full bg-[#00FF66]/[0.06] blur-[100px]" />
        <div className="absolute bottom-[16%] right-[24%] h-64 w-64 rounded-full bg-[#00E5FF]/[0.05] blur-[95px]" />
      </div>

      {/* Layer 2: Midground Three.js Orbital Particle Globe */}
      <div
        ref={mountRef}
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        aria-hidden="true"
      />

      {/* Graceful atmospheric fallback before WebGL mounts or if unavailable */}
      {!webglReady && (
        <div
          className="pointer-events-none absolute right-[8%] top-1/2 z-[1] h-[420px] w-[420px] -translate-y-1/2 rounded-full border border-[#00FF66]/15 bg-[radial-gradient(circle,rgba(0,255,102,0.12)_0%,rgba(6,19,14,0.3)_55%,rgba(3,7,6,0)_78%)]"
          aria-hidden="true"
        />
      )}

      {/* Typography Protection: smooth dark radial vignette & directional scrim behind left text column */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_62%_74%_at_24%_48%,rgba(3,7,6,0.92)_0%,rgba(3,7,6,0.72)_48%,rgba(3,7,6,0.14)_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-32 bg-[linear-gradient(to_top,#030706_0%,rgba(3,7,6,0)_100%)]"
        aria-hidden="true"
      />

      {/* Layer 3: Subtle floating glassmorphic telemetry pills near globe edges (desktop) */}
      <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block" aria-hidden="true">
        <div
          ref={pillRestonRef}
          className="absolute right-[29%] top-[27%] flex items-center gap-2 rounded-full border border-[#00FF66]/25 bg-[#06110D]/72 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#E2E8F0] shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md will-change-transform"
        >
          <span className="h-2 w-2 rounded-full bg-[#00FF66] shadow-[0_0_8px_#00FF66]" />
          <span>RESTON, VA — EST</span>
        </div>

        <div
          ref={pillLahoreRef}
          className="absolute bottom-[25%] right-[6%] flex items-center gap-2 rounded-full border border-[#00E5FF]/25 bg-[#061113]/72 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#E2E8F0] shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md will-change-transform"
        >
          <span className="h-2 w-2 rounded-full bg-[#00E5FF] shadow-[0_0_8px_#00E5FF]" />
          <span>LAHORE, PK — PKT</span>
        </div>
      </div>

      {/* Hero Foreground Content — crisp left-weighted composition for executive readability */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col justify-center px-5 pb-20 pt-28 sm:px-8 sm:pt-32 lg:pb-24 lg:pt-28">
        <div className="max-w-2xl">
          <h1 className="font-display text-[clamp(2.55rem,5.6vw,4.95rem)] font-bold leading-[0.99] tracking-[-0.036em] text-[#F8FAFC] [text-wrap:balance]">
            Global systems engineering built across two time zones
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-[#CBD5E1] sm:text-[17px]">
            Strategy from Reston, Virginia paired with full-stack engineering in Lahore, Pakistan.
            Websites, SaaS platforms, SEO, and brand systems delivered cleanly.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="vbc-btn-primary inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl px-7 text-sm font-semibold whitespace-nowrap"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="cursor-pointer whitespace-nowrap px-2 py-2.5 text-sm font-medium text-[#E2E8F0] transition-colors duration-150 hover:text-[#00FF66]"
            >
              Explore Services
            </button>
          </div>

          {/* Live CSAT Star Rating Readout */}
          <button
            type="button"
            onClick={onScrollToReviews}
            className="mt-8 inline-flex cursor-pointer items-center gap-2.5 text-[13px] text-[#CBD5E1] transition-colors duration-150 hover:text-[#F8FAFC] tabular-nums"
          >
            <span className="inline-flex items-center gap-0.5 text-[#FACC15]" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </span>
            <span className="font-semibold text-[#F8FAFC]">{averageRating.toFixed(1)} / 5.0</span>
            <span aria-hidden="true" className="text-[#475569]">
              ·
            </span>
            <span>Verified client satisfaction ({reviewCount} reviews)</span>
          </button>

          {/* Compact mobile-only node indicator row */}
          <div className="mt-6 flex flex-wrap items-center gap-3 text-[11px] font-medium tracking-[0.12em] text-[#94A3B8] lg:hidden">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00FF66]" />
              RESTON, VA — EST
            </span>
            <span className="text-[#334155]">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00E5FF]" />
              LAHORE, PK — PKT
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
