import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { faceGrid, type FaceDir } from "./faces";
import { createStickerTexture, type StickerTexture } from "./stickers";
import { useInView, usePrefersReducedMotion } from "../../lib/hooks";

type Axis = "x" | "y" | "z";
type Vec3 = [number, number, number];
type Move = { axis: Axis; layer: -1 | 1; dir: 1 | -1 };

const CUBIE = 0.94; // cubie edge (spacing is 1, so 0.06 gaps)
const STICKER = 0.8;
const SOLVE_MOVE = 0.42; // seconds per layer turn while solving
const SCRAMBLE_MOVE = 0.2; // seconds per layer turn while scrambling
const SOLVED_HOLD = 6.5; // seconds to show the solved cube
const INTRO = 1.8; // seconds for the first-load entrance (scale up + settle)

/**
 * Each face: which axis/side it sits on, how to rotate a +Z-facing plane onto
 * it, and how to map a cubie position to (u, v) on that face's 3×3 grid.
 */
const FACE_DEFS: {
  dir: FaceDir;
  axis: Axis;
  sign: 1 | -1;
  rot: Vec3;
  uv: (p: Vec3) => [number, number];
}[] = [
  { dir: "+z", axis: "z", sign: 1, rot: [0, 0, 0], uv: ([x, y]) => [x, y] },
  { dir: "-z", axis: "z", sign: -1, rot: [0, Math.PI, 0], uv: ([x, y]) => [-x, y] },
  { dir: "+x", axis: "x", sign: 1, rot: [0, Math.PI / 2, 0], uv: ([, y, z]) => [-z, y] },
  { dir: "-x", axis: "x", sign: -1, rot: [0, -Math.PI / 2, 0], uv: ([, y, z]) => [z, y] },
  { dir: "+y", axis: "y", sign: 1, rot: [-Math.PI / 2, 0, 0], uv: ([x, , z]) => [x, -z] },
  { dir: "-y", axis: "y", sign: -1, rot: [Math.PI / 2, 0, 0], uv: ([x, , z]) => [x, z] },
];

const AXIS_INDEX: Record<Axis, 0 | 1 | 2> = { x: 0, y: 1, z: 2 };

function randomScramble(length: number): Move[] {
  const axes: Axis[] = ["x", "y", "z"];
  const moves: Move[] = [];
  let last: Axis | null = null;
  while (moves.length < length) {
    const axis = axes[Math.floor(Math.random() * 3)];
    if (axis === last) continue;
    last = axis;
    moves.push({
      axis,
      layer: Math.random() < 0.5 ? -1 : 1,
      dir: Math.random() < 0.5 ? -1 : 1,
    });
  }
  return moves;
}

const invert = (moves: Move[]): Move[] =>
  [...moves].reverse().map((m) => ({ ...m, dir: (m.dir * -1) as 1 | -1 }));

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const _m = new THREE.Matrix4();
/** Remove float drift after a quarter turn: integer position, axis-aligned rotation. */
function snap(obj: THREE.Object3D) {
  obj.position.set(
    Math.round(obj.position.x),
    Math.round(obj.position.y),
    Math.round(obj.position.z),
  );
  _m.makeRotationFromQuaternion(obj.quaternion);
  const e = _m.elements;
  for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) e[i] = Math.round(e[i]);
  obj.quaternion.setFromRotationMatrix(_m);
}

function Cube({ animate }: { animate: boolean }) {
  const intro = useRef<THREE.Group>(null);
  const introState = useRef({ t: 0, frames: 0 });
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const cubieRefs = useRef<THREE.Group[]>([]);

  const body = useMemo(() => new RoundedBoxGeometry(CUBIE, CUBIE, CUBIE, 4, 0.09), []);
  const plane = useMemo(() => new THREE.PlaneGeometry(STICKER, STICKER), []);
  const bodyMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#0c0c0e",
        metalness: 0.6,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        iridescence: 0.35,
        envMapIntensity: 1.4,
      }),
    [],
  );

  // 54 sticker textures, keyed by face
  const textures = useMemo(() => {
    const map = new Map<FaceDir, StickerTexture[]>();
    for (const f of FACE_DEFS) map.set(f.dir, faceGrid(f.dir).map(createStickerTexture));
    return map;
  }, []);

  // Redraw once Geist Mono is available so text stickers use it
  useEffect(() => {
    let cancelled = false;
    document.fonts
      .load('500 32px "Geist Mono"')
      .then(() => {
        if (!cancelled) textures.forEach((list) => list.forEach((t) => t.redraw()));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [textures]);

  useEffect(
    () => () => {
      textures.forEach((list) => list.forEach((t) => t.texture.dispose()));
      body.dispose();
      plane.dispose();
      bodyMaterial.dispose();
    },
    [textures, body, plane, bodyMaterial],
  );

  // The 26 visible cubies and the stickers on their outward faces
  const cubies = useMemo(() => {
    const list: {
      pos: Vec3;
      stickers: { position: Vec3; rotation: Vec3; texture: THREE.Texture }[];
    }[] = [];
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          const pos: Vec3 = [x, y, z];
          const stickers = FACE_DEFS.filter((f) => pos[AXIS_INDEX[f.axis]] === f.sign).map(
            (f) => {
              const [u, v] = f.uv(pos);
              const offset: Vec3 = [0, 0, 0];
              offset[AXIS_INDEX[f.axis]] = f.sign * (CUBIE / 2 + 0.002);
              return {
                position: offset,
                rotation: f.rot,
                texture: textures.get(f.dir)![(1 - v) * 3 + (u + 1)].texture,
              };
            },
          );
          list.push({ pos, stickers });
        }
    return list;
  }, [textures]);

  // ---- Layer-turn engine -------------------------------------------------
  const engine = useRef({
    started: false,
    phase: "solving" as "solving" | "solved" | "scrambling",
    wait: 1,
    queue: [] as Move[],
    history: [] as Move[],
    current: null as null | { move: Move; t: number; dur: number; members: THREE.Group[] },
  });

  const beginMove = (move: Move, dur: number) => {
    const p = pivot.current!;
    p.rotation.set(0, 0, 0);
    p.updateMatrixWorld();
    const members = cubieRefs.current.filter(
      (c) => Math.round(c.position[move.axis]) === move.layer,
    );
    members.forEach((c) => p.attach(c));
    engine.current.current = { move, t: 0, dur, members };
  };

  const finishMove = () => {
    const cur = engine.current.current!;
    const p = pivot.current!;
    p.rotation[cur.move.axis] = (cur.move.dir * Math.PI) / 2;
    p.updateMatrixWorld();
    cur.members.forEach((c) => {
      root.current!.attach(c);
      snap(c);
    });
    engine.current.current = null;
  };

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 20); // avoid jumps after tab switches
    const e = engine.current;

    // Start scrambled, then solve
    if (!e.started && cubieRefs.current.length === 26) {
      e.started = true;
      if (animate) {
        e.history = randomScramble(14);
        for (const m of e.history) {
          beginMove(m, 0);
          finishMove();
        }
        e.queue = invert(e.history);
        e.wait = INTRO * 0.55; // start solving as the entrance settles
      }
    }

    if (!animate) return;

    // Entrance: grow from slightly smaller with a small spin that settles.
    // The first couple of frames are skipped (texture uploads can stall them).
    const ii = introState.current;
    if (ii.t < 1) {
      if (++ii.frames > 2) ii.t = Math.min(1, ii.t + dt / INTRO);
      const k = easeOutCubic(ii.t);
      intro.current!.scale.setScalar(0.72 + 0.28 * k);
      intro.current!.rotation.y = (1 - k) * -0.9;
      intro.current!.rotation.x = (1 - k) * 0.25;
    }

    // Idle motion + gentle tilt toward the pointer
    spin.current!.rotation.y += dt * 0.16;
    spin.current!.rotation.x = 0.3 + Math.sin(state.clock.elapsedTime * 0.21) * 0.5;
    tilt.current!.rotation.x = THREE.MathUtils.lerp(tilt.current!.rotation.x, -state.pointer.y * 0.18, 0.05);
    tilt.current!.rotation.y = THREE.MathUtils.lerp(tilt.current!.rotation.y, state.pointer.x * 0.25, 0.05);

    if (e.current) {
      const cur = e.current;
      cur.t = Math.min(cur.t + dt / cur.dur, 1);
      pivot.current!.rotation[cur.move.axis] = (cur.move.dir * Math.PI * easeInOut(cur.t)) / 2;
      if (cur.t >= 1) finishMove();
      return;
    }

    if (e.wait > 0) {
      e.wait -= dt;
      return;
    }

    if (e.queue.length) {
      beginMove(e.queue.shift()!, e.phase === "scrambling" ? SCRAMBLE_MOVE : SOLVE_MOVE);
      e.wait = e.phase === "scrambling" ? 0.02 : 0.08;
      return;
    }

    // Queue drained: advance the cycle
    if (e.phase === "solving") {
      e.phase = "solved";
      e.wait = SOLVED_HOLD;
    } else if (e.phase === "solved") {
      e.phase = "scrambling";
      e.history = randomScramble(14);
      e.queue = [...e.history];
    } else {
      e.phase = "solving";
      e.wait = 0.7;
      e.queue = invert(e.history);
    }
  });

  return (
    <group ref={intro} scale={animate ? 0.72 : 1}>
      <group ref={tilt}>
        <group ref={spin} rotation={[0.45, -0.6, 0]}>
          <group ref={root}>
            <group ref={pivot} />
            {cubies.map((c, i) => (
              <group
                key={c.pos.join(",")}
                position={c.pos}
                ref={(el) => {
                  if (el) cubieRefs.current[i] = el;
                }}
              >
                <mesh geometry={body} material={bodyMaterial} />
                {c.stickers.map((s, j) => (
                  <mesh key={j} geometry={plane} position={s.position} rotation={s.rotation}>
                    <meshBasicMaterial map={s.texture} transparent toneMapped={false} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * Studio reflections built in-scene (no HDR download, no drei): a few glowing
 * panels are baked into an environment map with PMREM.
 */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const studio = new THREE.Scene();
    const geo = new THREE.PlaneGeometry(1, 1);
    const panel = (intensity: number, pos: Vec3, rot: Vec3, scale: Vec3) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(1, 1, 1).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      mesh.scale.set(...scale);
      mesh.lookAt(0, 0, 0);
      studio.add(mesh);
    };
    panel(2.5, [0, 6, -3], [0, 0, 0], [12, 2, 1]); // top/back strip
    panel(1.6, [-6, 1, 0], [0, 0, 0], [0.4, 20, 1]); // left edge light
    panel(1.6, [6, -1, 1], [0, 0, 0], [0.4, 20, 1]); // right edge light
    panel(3, [3, 4, 6], [0, 0, 0], [2.5, 2.5, 1]); // key light, front-right

    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(studio, 0.02).texture;
    scene.environment = env;

    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
      geo.dispose();
      studio.traverse((o) => {
        if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose();
      });
    };
  }, [gl, scene]);

  return null;
}

export default function HeroCube() {
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: "0px", once: false });
  // Fade + unblur the canvas in once WebGL is ready, instead of popping in
  const [ready, setReady] = useState(false);

  return (
    <div
      ref={ref}
      aria-hidden
      className={`h-full w-full transition-[opacity,filter] duration-[1400ms] ease-out motion-reduce:transition-none ${
        ready ? "opacity-100 blur-0" : "opacity-0 blur-md"
      }`}
    >
      <Canvas
        onCreated={() => requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 10], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={reduced ? "demand" : inView ? "always" : "never"}
      >
        <ambientLight intensity={0.25} />
        <Cube animate={!reduced} />
        <StudioEnvironment />
      </Canvas>
    </div>
  );
}
