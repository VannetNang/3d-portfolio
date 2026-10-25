import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Center, Float, OrbitControls } from "@react-three/drei";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import * as THREE from "three";
import { RoomModel } from "./RoomModel";
import SeasonParticles from "./SeasonParticles";
import { DEFAULT_SEASON } from "@/constants/seasons.js";

/* =====================  TUNING KNOBS  ===================== */

// Model size. The exported model is huge (its meshes sit ~59 units from the
// origin), so FitModel centres it and scales its longest side to this value.
const TARGET_SIZE = 4.2;

// FRONT of the room, as the camera's angle around the model (degrees).
// 225 = the front view. If it's ever off-centre, calibrate it: set
// DEBUG_ANGLE = true, drag to the view you like best, read the number in the
// console, and paste it here. Then set DEBUG_ANGLE back to false.
const FRONT_DEG = 225;
const DEBUG_ANGLE = false;

// How far users can turn left/right from the front before it stops (each way).
// Keep it low enough that the outside of the walls never shows.
const HALF_RANGE_DEG = 50;

// How far users can tilt: 0 = straight down, 90 = level with the floor.
const POLAR_MIN_DEG = 20;
const POLAR_MAX_DEG = 80;

// Start camera distance / height
const CAM_RADIUS = 9;
const CAM_POLAR_DEG = 75;

// Desktop zoom limits (distance from the model)
const ZOOM_MIN = 7;
const ZOOM_MAX = 10;

// Idle sweep: swings left and right between the limits, slowing at each end
const AUTO_SPEED = 1;
const EASE_ZONE_DEG = 18; // starts slowing this far from each limit
const RESUME_MS = 800; // idle sweep resumes this long after the user lets go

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

/* Centres + scales the model. Also "pops" it whenever the language changes
   (a quick scale-up with a small turn), like the navbar and hero text do. */
function FitModel({ children, lang }) {
  const ref = useRef(null); // measured + auto-scaled
  const pop = useRef(null); // animated on language change
  const prevLang = useRef(lang);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const size = new THREE.Box3()
      .setFromObject(ref.current)
      .getSize(new THREE.Vector3());
    const max = Math.max(size.x, size.y, size.z);
    if (max > 0) setScale(TARGET_SIZE / max);
  }, []);

  // Compare with the previous language (not a "first run" flag), so React
  // StrictMode's double effect in dev doesn't trigger a pop on page load.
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
      {/* the animated group sits INSIDE the auto-scaled one, so they never fight */}
      <group ref={pop}>
        <Center>{children}</Center>
      </group>
    </group>
  );
}

/* Keeps the room fully visible in any canvas shape. On wide canvases (desktop)
   it does nothing; on tall/narrow ones (phones, tablet columns) it scales the
   room down so the sides are never cropped. */
function Responsive({ children }) {
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const k = THREE.MathUtils.clamp(aspect / 1.1, 0.5, 1);
  return <group scale={k}>{children}</group>;
}

/* Orbit controls limited to the front of the room, with a ping-pong idle sweep */
function Controls({ coarse }) {
  const ref = useRef(null);
  const gl = useThree((s) => s.gl);
  const dir = useRef(1); // +1 = sweeping toward the right limit, -1 = toward the left
  const timer = useRef(null);
  const touchSet = useRef(false);

  const front = rad(FRONT_DEG);
  const half = rad(HALF_RANGE_DEG);
  const ease = rad(EASE_ZONE_DEG);

  useEffect(() => () => clearTimeout(timer.current), []);

  useFrame(() => {
    const c = ref.current;
    if (!c) return;

    // Touch: let vertical swipes scroll the page; horizontal drags still turn the room
    if (coarse && !touchSet.current) {
      gl.domElement.style.touchAction = "pan-y";
      touchSet.current = true;
    }

    if (!c.autoRotate) return;

    // Where is the camera, relative to the front? (-half .. +half)
    const rel =
      THREE.MathUtils.euclideanModulo(
        c.getAzimuthalAngle() - front + Math.PI,
        Math.PI * 2,
      ) - Math.PI;

    // Reached a limit: turn around
    if (rel >= half - 0.02) dir.current = -1;
    else if (rel <= -half + 0.02) dir.current = 1;

    // Slow down smoothly as it nears the limit, speed back up after turning
    const toLimit = dir.current > 0 ? half - rel : half + rel;
    const k = THREE.MathUtils.smoothstep(toLimit, 0, ease);
    // (OrbitControls: positive autoRotateSpeed moves the angle down, hence the minus)
    c.autoRotateSpeed = -dir.current * AUTO_SPEED * (0.05 + 0.95 * k);
  });

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enableDamping
      enablePan={false}
      // Left / right: front of the room only
      minAzimuthAngle={front - half}
      maxAzimuthAngle={front + half}
      // Up / down
      minPolarAngle={rad(POLAR_MIN_DEG)}
      maxPolarAngle={rad(POLAR_MAX_DEG)}
      // Zoom: desktop only
      enableZoom={!coarse}
      minDistance={ZOOM_MIN}
      maxDistance={ZOOM_MAX}
      zoomSpeed={0.6}
      // Idle sweep: pause while the user is interacting, resume after a moment
      autoRotate={!DEBUG_ANGLE}
      autoRotateSpeed={AUTO_SPEED}
      onStart={() => {
        clearTimeout(timer.current);
        if (ref.current) ref.current.autoRotate = false;
      }}
      onEnd={() => {
        if (DEBUG_ANGLE) return;
        timer.current = setTimeout(() => {
          if (ref.current) ref.current.autoRotate = true;
        }, RESUME_MS);
      }}
      onChange={
        DEBUG_ANGLE
          ? () =>
              console.log(
                "azimuth (degrees):",
                Math.round(
                  THREE.MathUtils.radToDeg(ref.current.getAzimuthalAngle()),
                ),
              )
          : undefined
      }
    />
  );
}

export default function HeroCanvas({ season = DEFAULT_SEASON }) {
  const { i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;

  const wrap = useRef(null);
  const [inView, setInView] = useState(true);

  // Stop rendering while the hero is scrolled out of view (saves battery/GPU)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  // Phones and tablets: no zoom, vertical swipes scroll the page, fewer particles
  const coarse = useMemo(
    () => window.matchMedia("(pointer: coarse)").matches,
    [],
  );

  return (
    <div ref={wrap} className="relative h-full w-full min-w-0">
      {/* absolute: the canvas's pixel size must never push the layout wider,
          otherwise its column refuses to shrink when the window gets narrower */}
      <div className="absolute inset-0">
        <Canvas
          frameloop={inView ? "always" : "never"}
          camera={{ position: cameraStart(), fov: 40 }}
          dpr={[1, 1.75]}
          gl={{ alpha: true, antialias: true }} // transparent: the paper grid shows through
        >
          <ambientLight intensity={1.2} />
          <directionalLight position={[5, 8, 5]} intensity={1.5} />

          <Suspense fallback={null}>
            <Responsive>
              <Float floatIntensity={0.5} rotationIntensity={0.2} speed={1.5}>
                <FitModel lang={lang}>
                  <RoomModel />
                </FitModel>
              </Float>
            </Responsive>

            {/* outside <Float> so the particles don't bob with the room */}
            <SeasonParticles season={season} intensity={coarse ? 0.6 : 1} />
          </Suspense>

          <Controls coarse={coarse} />
        </Canvas>
      </div>
    </div>
  );
}
