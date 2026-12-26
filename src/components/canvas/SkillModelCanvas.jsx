import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";

const COLORS = {
  offWhite: "#f5f5f4",
  lightSlate: "#e2e8f0",
  slate: "#cbd5e1",
  mutedSlate: "#94a3b8",
  sun: "#e0391d",
  ruri: "#1e50a2",
  tokiwa: "#1b7a4b",
  yamabuki: "#e8a200",
};

function FloatingGroup({ children, reducedMotion }) {
  const ref = useRef(null);

  useFrame((state) => {
    if (reducedMotion || !ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = Math.sin(t * 1.4) * 0.08;
    ref.current.rotation.x = Math.sin(t * 0.6) * 0.05;
  });

  return <group ref={ref}>{children}</group>;
}

/* Frontend: layered light-mode 3D browser/UI frame */
function FrontendModel() {
  return (
    <group rotation={[0.14, -0.35, 0]}>
      {/* Frosted back depth plane */}
      <RoundedBox
        args={[2.12, 1.46, 0.07]}
        radius={0.04}
        smoothness={4}
        position={[0.18, -0.11, -0.26]}
      >
        <meshStandardMaterial
          color={COLORS.lightSlate}
          roughness={0.35}
          metalness={0.12}
          transparent
          opacity={0.85}
        />
      </RoundedBox>

      {/* Main browser window */}
      <RoundedBox args={[2.1, 1.44, 0.1]} radius={0.05} smoothness={4}>
        <meshStandardMaterial
          color={COLORS.sun}
          roughness={0.3}
          metalness={0.12}
        />
      </RoundedBox>

      {/* Soft header bar */}
      <RoundedBox
        args={[2.1, 0.24, 0.11]}
        radius={0.035}
        smoothness={4}
        position={[0, 0.6, 0.005]}
      >
        <meshStandardMaterial
          color={COLORS.offWhite}
          roughness={0.3}
          metalness={0.08}
        />
      </RoundedBox>

      {/* Window dots */}
      <mesh position={[-0.86, 0.6, 0.075]}>
        <sphereGeometry args={[0.046, 20, 20]} />
        <meshStandardMaterial color={COLORS.sun} roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[-0.72, 0.6, 0.075]}>
        <sphereGeometry args={[0.046, 20, 20]} />
        <meshStandardMaterial color={COLORS.yamabuki} roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[-0.58, 0.6, 0.075]}>
        <sphereGeometry args={[0.046, 20, 20]} />
        <meshStandardMaterial color={COLORS.tokiwa} roughness={0.25} metalness={0.1} />
      </mesh>

      {/* Floating UI accent card left */}
      <RoundedBox
        args={[0.72, 0.84, 0.085]}
        radius={0.04}
        smoothness={4}
        position={[-0.52, -0.09, 0.2]}
      >
        <meshStandardMaterial
          color={COLORS.offWhite}
          roughness={0.28}
          metalness={0.08}
        />
      </RoundedBox>

      {/* Floating UI content bars right */}
      <RoundedBox
        args={[0.92, 0.22, 0.07]}
        radius={0.03}
        smoothness={4}
        position={[0.42, 0.21, 0.18]}
      >
        <meshStandardMaterial
          color={COLORS.offWhite}
          roughness={0.28}
          metalness={0.08}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.92, 0.16, 0.06]}
        radius={0.025}
        smoothness={4}
        position={[0.42, -0.08, 0.15]}
      >
        <meshStandardMaterial
          color={COLORS.lightSlate}
          roughness={0.35}
          metalness={0.08}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.62, 0.16, 0.065]}
        radius={0.025}
        smoothness={4}
        position={[0.27, -0.34, 0.16]}
      >
        <meshStandardMaterial
          color={COLORS.offWhite}
          transparent
          opacity={0.92}
          roughness={0.28}
          metalness={0.08}
        />
      </RoundedBox>
    </group>
  );
}

/* Backend: sleek light-mode server blade / API node cluster */
function BackendModel() {
  const blades = [0.64, 0, -0.64];

  return (
    <group rotation={[0.16, 0.35, 0]}>
      {/* Vertical connector spine */}
      <RoundedBox
        args={[0.14, 1.66, 0.14]}
        radius={0.04}
        smoothness={4}
        position={[0, 0, -0.66]}
      >
        <meshStandardMaterial
          color={COLORS.ruri}
          emissive={COLORS.ruri}
          emissiveIntensity={0.22}
          roughness={0.28}
          metalness={0.18}
        />
      </RoundedBox>

      {blades.map((y) => (
        <group key={y} position={[0, y, 0]}>
          <RoundedBox args={[1.96, 0.42, 1.24]} radius={0.07} smoothness={5}>
            <meshStandardMaterial
              color={COLORS.ruri}
              roughness={0.28}
              metalness={0.2}
            />
          </RoundedBox>

          {/* Subtle top chamfer accent strip */}
          <RoundedBox
            args={[1.16, 0.07, 0.06]}
            radius={0.025}
            smoothness={3}
            position={[-0.24, 0, 0.625]}
          >
            <meshStandardMaterial
              color={COLORS.offWhite}
              emissive="#ffffff"
              emissiveIntensity={0.12}
              roughness={0.25}
              metalness={0.12}
            />
          </RoundedBox>

          {/* Status LEDs */}
          <mesh position={[0.56, 0, 0.635]}>
            <sphereGeometry args={[0.052, 20, 20]} />
            <meshStandardMaterial
              color={COLORS.tokiwa}
              emissive={COLORS.tokiwa}
              emissiveIntensity={0.35}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0.74, 0, 0.635]}>
            <sphereGeometry args={[0.052, 20, 20]} />
            <meshStandardMaterial
              color={COLORS.yamabuki}
              emissive={COLORS.yamabuki}
              emissiveIntensity={0.3}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* Database: three stacked glossy light-mode discs with a subtle floating ring */
function DatabaseModel() {
  const layers = [0.64, 0, -0.64];

  return (
    <group rotation={[0.2, 0.1, 0]}>
      {layers.map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <cylinderGeometry args={[0.92, 0.92, 0.42, 48]} />
            <meshStandardMaterial
              color={COLORS.tokiwa}
              roughness={0.26}
              metalness={0.2}
            />
          </mesh>
          {/* Top rim ring */}
          <mesh position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.9, 0.032, 16, 56]} />
            <meshStandardMaterial
              color="#6ee7b7"
              roughness={0.24}
              metalness={0.2}
            />
          </mesh>
          {/* Subtle front indicator */}
          <mesh position={[0.62, 0, 0.67]}>
            <sphereGeometry args={[0.052, 20, 20]} />
            <meshStandardMaterial
              color={COLORS.offWhite}
              emissive="#ffffff"
              emissiveIntensity={0.2}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle floating ring */}
      <mesh rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[1.38, 0.024, 16, 72]} />
        <meshStandardMaterial
          color={COLORS.tokiwa}
          roughness={0.28}
          metalness={0.25}
          transparent
          opacity={0.65}
        />
      </mesh>
    </group>
  );
}

/* Deployment / Tools: light-mode cube cluster with orbiting nodes */
function ToolsModel({ reducedMotion }) {
  const orbitRef = useRef(null);

  useFrame((_, delta) => {
    if (reducedMotion || !orbitRef.current) return;
    orbitRef.current.rotation.y += Math.min(delta, 0.05) * 0.45;
  });

  const nodes = [
    [1.36, 0.24, 0],
    [-1.26, -0.2, 0.44],
    [0.2, 0.64, -1.2],
  ];

  return (
    <group rotation={[0.14, -0.25, 0]}>
      {/* Central amber deployment cube */}
      <RoundedBox args={[1.05, 1.05, 1.05]} radius={0.16} smoothness={5}>
        <meshStandardMaterial
          color={COLORS.yamabuki}
          roughness={0.28}
          metalness={0.18}
        />
      </RoundedBox>

      {/* Secondary soft slate cube */}
      <RoundedBox
        args={[0.54, 0.54, 0.54]}
        radius={0.1}
        smoothness={4}
        position={[0.78, -0.28, 0.44]}
      >
        <meshStandardMaterial
          color={COLORS.slate}
          roughness={0.34}
          metalness={0.15}
        />
      </RoundedBox>

      {/* Frosted off-white accent cube */}
      <RoundedBox
        args={[0.44, 0.44, 0.44]}
        radius={0.09}
        smoothness={4}
        position={[-0.75, 0.34, -0.35]}
      >
        <meshStandardMaterial
          color={COLORS.offWhite}
          roughness={0.28}
          metalness={0.1}
          transparent
          opacity={0.92}
        />
      </RoundedBox>

      {/* Orbiting nodes + clean subtle ring */}
      <group ref={orbitRef}>
        <mesh rotation={[Math.PI / 2.2, 0.3, 0]}>
          <torusGeometry args={[1.38, 0.022, 16, 72]} />
          <meshStandardMaterial
            color={COLORS.mutedSlate}
            transparent
            opacity={0.55}
            roughness={0.35}
            metalness={0.2}
          />
        </mesh>

        {nodes.map((pos, i) => (
          <mesh key={i} position={pos}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color={i === 0 ? COLORS.sun : i === 1 ? COLORS.ruri : COLORS.tokiwa}
              roughness={0.25}
              metalness={0.22}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function ResponsiveScale({ children }) {
  const { width, height } = useThree((s) => s.size);
  const minDim = Math.min(width, height);
  // Keep every procedural model comfortably framed across mobile, tablet, and desktop
  const scale = minDim < 240 ? 0.72 : minDim < 300 ? 0.82 : minDim < 340 ? 0.9 : 0.96;
  return <group scale={scale}>{children}</group>;
}

function TouchActionHelper() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.domElement.style.setProperty("touch-action", "pan-y");
  }, [gl]);
  return null;
}

function CategoryModel({ category, reducedMotion }) {
  switch (category) {
    case "frontend":
      return <FrontendModel />;
    case "backend":
      return <BackendModel />;
    case "database":
      return <DatabaseModel />;
    case "tools":
      return <ToolsModel reducedMotion={reducedMotion} />;
    default:
      return <FrontendModel />;
  }
}

export default function SkillModelCanvas({ category = "frontend" }) {
  const reducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.4, 4.4], fov: 38 }}
      gl={{ alpha: true, antialias: true }}
    >
      {/* Bright, soft studio lighting */}
      <ambientLight intensity={1.15} />
      <hemisphereLight args={["#ffffff", "#e8e6e1", 1.1]} />
      <directionalLight position={[5, 6, 5]} intensity={1.2} color="#fffaf0" />
      <directionalLight position={[-5, 3, -4]} intensity={0.6} color="#e0f2fe" />

      <Suspense fallback={null}>
        <ResponsiveScale>
          <FloatingGroup reducedMotion={reducedMotion}>
            <CategoryModel category={category} reducedMotion={reducedMotion} />
          </FloatingGroup>
        </ResponsiveScale>
        <Environment preset="city" />
        <ContactShadows
          position={[0, -1.25, 0]}
          opacity={0.18}
          scale={6}
          blur={2.4}
          far={4}
        />
      </Suspense>

      <TouchActionHelper />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        autoRotate={!reducedMotion}
        autoRotateSpeed={1.2}
      />
    </Canvas>
  );
}
