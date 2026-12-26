import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PARTICLES, DEFAULT_SEASON } from "@/constants/seasons.js";

// Half-size of the box the particles live in, centred on the diorama
const BOX = { x: 5, z: 5, yMin: -1.5, yMax: 4.5 };

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// White shapes drawn on a canvas; vertex colours tint them per particle
function makeSprite(shape) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";

  if (shape === "petal") {
    g.translate(32, 32);
    g.rotate(-0.6);
    g.beginPath();
    g.moveTo(0, -24);
    g.bezierCurveTo(22, -16, 20, 14, 0, 24);
    g.bezierCurveTo(-20, 14, -22, -16, 0, -24);
    g.fill();
  } else if (shape === "leaf") {
    g.beginPath();
    g.moveTo(32, 6);
    g.quadraticCurveTo(58, 28, 32, 58);
    g.quadraticCurveTo(6, 28, 32, 6);
    g.fill();
    g.strokeStyle = "rgba(0,0,0,0.28)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(32, 12);
    g.lineTo(32, 58);
    g.stroke();
  } else {
    // "glow" (sun motes) and "flake" (snow): soft round dots
    const hard = shape === "flake";
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(
      hard ? 0.55 : 0.35,
      hard ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.5)",
    );
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * <SeasonParticles season="spring" intensity={1} />
 * season    : "spring" | "summer" | "autumn" | "winter"
 * intensity : multiplier for the particle count (0.5 = half as many)
 */
export default function SeasonParticles({
  season = DEFAULT_SEASON,
  intensity = 1,
}) {
  const cfg = PARTICLES[season] ?? PARTICLES[DEFAULT_SEASON];
  const geo = useRef(null);

  const texture = useMemo(() => makeSprite(cfg.shape), [cfg.shape]);
  useEffect(() => () => texture.dispose(), [texture]);

  // Positions, colours and per-particle velocity/phase; rebuilt when the season changes
  const data = useMemo(() => {
    const n = Math.max(1, Math.round(cfg.count * intensity));
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const vel = new Float32Array(n * 3);
    const phase = new Float32Array(n);
    const hz = new Float32Array(n);
    const color = new THREE.Color();

    for (let i = 0; i < n; i++) {
      const k = i * 3;
      pos[k] = rand(-BOX.x, BOX.x);
      pos[k + 1] = rand(BOX.yMin, BOX.yMax);
      pos[k + 2] = rand(-BOX.z, BOX.z);

      color.set(pick(cfg.colors));
      col[k] = color.r;
      col[k + 1] = color.g;
      col[k + 2] = color.b;

      vel[k] = cfg.drift * rand(0.5, 1.5);
      vel[k + 1] = -cfg.fall * rand(0.6, 1.4);
      vel[k + 2] = rand(-0.1, 0.1);

      phase[i] = rand(0, Math.PI * 2);
      hz[i] = rand(cfg.swayHz[0], cfg.swayHz[1]);
    }
    return { n, pos, col, vel, phase, hz };
  }, [cfg, intensity]);

  useFrame((state, delta) => {
    if (!geo.current) return;
    const dt = Math.min(delta, 0.05); // no jumps after tab switches
    const t = state.clock.elapsedTime;
    const pos = geo.current.attributes.position.array;
    const { n, vel, phase, hz } = data;

    for (let i = 0; i < n; i++) {
      const k = i * 3;
      const w = Math.sin(t * hz[i] + phase[i]) * cfg.sway;
      const w2 = Math.cos(t * hz[i] * 0.8 + phase[i]) * cfg.sway;

      pos[k] += (vel[k] + w * 0.3) * dt;
      pos[k + 1] += (vel[k + 1] + w2 * 0.05) * dt;
      pos[k + 2] += (vel[k + 2] + w2 * 0.3) * dt;

      // Respawn on the opposite side when leaving the box
      if (pos[k + 1] < BOX.yMin) {
        pos[k + 1] = BOX.yMax;
        pos[k] = rand(-BOX.x, BOX.x);
        pos[k + 2] = rand(-BOX.z, BOX.z);
      } else if (pos[k + 1] > BOX.yMax) {
        pos[k + 1] = BOX.yMin;
        pos[k] = rand(-BOX.x, BOX.x);
        pos[k + 2] = rand(-BOX.z, BOX.z);
      }
      if (pos[k] > BOX.x) pos[k] = -BOX.x;
      else if (pos[k] < -BOX.x) pos[k] = BOX.x;
      if (pos[k + 2] > BOX.z) pos[k + 2] = -BOX.z;
      else if (pos[k + 2] < -BOX.z) pos[k + 2] = BOX.z;
    }

    geo.current.attributes.position.needsUpdate = true;
  });

  return (
    <points key={season} frustumCulled={false}>
      <bufferGeometry ref={geo}>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[data.col, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={cfg.size}
        vertexColors
        transparent
        opacity={0.95}
        depthWrite={false}
        alphaTest={0.02}
        sizeAttenuation
      />
    </points>
  );
}
