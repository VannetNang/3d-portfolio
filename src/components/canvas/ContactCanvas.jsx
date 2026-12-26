import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useGLTF,
  Center,
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
} from "@react-three/drei";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import * as THREE from "three";

/* =====================  TUNING KNOBS  ===================== */

// Match HeroCanvas framing and auto-rotation behavior
const TARGET_SIZE = 6.5;
const FRONT_DEG = 25;
const HALF_RANGE_DEG = 50;
const POLAR_MIN_DEG = 20;
const POLAR_MAX_DEG = 80;
const CAM_RADIUS = 9;
const CAM_POLAR_DEG = 75;
const ZOOM_MIN = 7;
const ZOOM_MAX = 10;
const AUTO_SPEED = 1;
const EASE_ZONE_DEG = 18;
const RESUME_MS = 800;

/* ========================================================== */

const rad = THREE.MathUtils.degToRad;

const cameraStart = () => {
  const th = rad(FRONT_DEG);
  const ph = rad(CAM_POLAR_DEG);
  return [
    CAM_RADIUS * Math.sin(ph) * Math.sin(th),
    CAM_RADIUS * Math.cos(ph),
    CAM_RADIUS * Math.sin(ph) * Math.cos(th),
  ];
};

function OfficeDiorama() {
  const { scene } = useGLTF("/models/contact/contact-office.glb");
  return <primitive object={scene} />;
}

useGLTF.preload("/models/contact/contact-office.glb");

/* Centres + scales the model. Also "pops" it whenever the language changes. */
function FitModel({ children, lang }) {
  const ref = useRef(null);
  const pop = useRef(null);
  const prevLang = useRef(lang);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const size = new THREE.Box3()
      .setFromObject(ref.current)
      .getSize(new THREE.Vector3());
    const max = Math.max(size.x, size.y, size.z);
    if (max > 0) setScale(TARGET_SIZE / max);
  }, []);

  useEffect(() => {
    if (prevLang.current === lang) return;
    prevLang.current = lang;

    const g = pop.current;
    if (!g) return;
    gsap.killTweensOf([g.scale, g.rotation]);
    gsap.fromTo(
      g.scale,
      { x: 0.86, y: 0.86, z: 0.86 },
      { x: 1, y: 1, z: 1, duration: 0.9, ease: "back.out(1.8)" },
    );
    gsap.fromTo(
      g.rotation,
      { y: -0.5 },
      { y: 0, duration: 1.1, ease: "power3.out" },
    );
  }, [lang]);

  return (
    <group ref={ref} scale={scale}>
      <group ref={pop}>
        <Center>{children}</Center>
      </group>
    </group>
  );
}

/* Keeps the model comfortably scaled across mobile, tablet, and desktop without touching FRONT_DEG. */
function Responsive({ children }) {
  const { width, height } = useThree((s) => s.size);
  const aspect = width / Math.max(height, 1);
  const baseScale = width < 480 ? 0.78 : width < 768 ? 0.84 : width < 1024 ? 0.88 : 0.9;
  const k = Math.min(baseScale, THREE.MathUtils.clamp(aspect / 1.05, 0.7, 0.95));
  return <group scale={k}>{children}</group>;
}

/* Orbit controls limited to the front of the model, with a ping-pong idle sweep */
function Controls({ coarse }) {
  const ref = useRef(null);
  const gl = useThree((s) => s.gl);
  const dir = useRef(1);
  const timer = useRef(null);

  const front = rad(FRONT_DEG);
  const half = rad(HALF_RANGE_DEG);
  const ease = rad(EASE_ZONE_DEG);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!coarse) return;
    gl.domElement.style.setProperty("touch-action", "pan-y");
  }, [coarse, gl]);

  useFrame(() => {
    const c = ref.current;
    if (!c || !c.autoRotate) return;

    const rel =
      THREE.MathUtils.euclideanModulo(
        c.getAzimuthalAngle() - front + Math.PI,
        Math.PI * 2,
      ) - Math.PI;

    if (rel >= half - 0.02) dir.current = -1;
    else if (rel <= -half + 0.02) dir.current = 1;

    const toLimit = dir.current > 0 ? half - rel : half + rel;
    const k = THREE.MathUtils.smoothstep(toLimit, 0, ease);
    c.autoRotateSpeed = -dir.current * AUTO_SPEED * (0.05 + 0.95 * k);
  });

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enableDamping
      enablePan={false}
      minAzimuthAngle={front - half}
      maxAzimuthAngle={front + half}
      minPolarAngle={rad(POLAR_MIN_DEG)}
      maxPolarAngle={rad(POLAR_MAX_DEG)}
      enableZoom={false}
      minDistance={ZOOM_MIN}
      maxDistance={ZOOM_MAX}
      zoomSpeed={0.6}
      autoRotate
      autoRotateSpeed={AUTO_SPEED}
      onStart={() => {
        clearTimeout(timer.current);
        if (ref.current) ref.current.autoRotate = false;
      }}
      onEnd={() => {
        timer.current = setTimeout(() => {
          if (ref.current) ref.current.autoRotate = true;
        }, RESUME_MS);
      }}
    />
  );
}

export default function ContactCanvas() {
  const { i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;

  const wrap = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  const coarse = useMemo(
    () => window.matchMedia("(pointer: coarse)").matches,
    [],
  );

  return (
    <div
      ref={wrap}
      className="relative h-60 w-full max-w-full min-w-0 sm:h-72 md:h-80 lg:h-[380px]"
    >
      <div className="absolute inset-0">
        <Canvas
          frameloop={inView ? "always" : "never"}
          shadows
          dpr={[1, 1.75]}
          camera={{ position: cameraStart(), fov: 40 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={1.2} />
          <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />

          <Suspense fallback={null}>
            <Responsive>
              <Float floatIntensity={0.5} rotationIntensity={0.2} speed={1.5}>
                <FitModel lang={lang}>
                  <OfficeDiorama />
                </FitModel>
              </Float>
            </Responsive>
            <Environment preset="city" />
            <ContactShadows
              position={[0, -2.0, 0]}
              opacity={0.2}
              scale={10}
              blur={2.6}
              far={5}
            />
          </Suspense>

          <Controls coarse={coarse} />
        </Canvas>
      </div>
    </div>
  );
}
