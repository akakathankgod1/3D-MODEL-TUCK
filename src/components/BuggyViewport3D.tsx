import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Maximize2, Minimize2 } from 'lucide-react';

export type ViewportEnvironment = 'snow' | 'studio';

interface BuggyViewport3DProps {
  bodyHex: string;
  secondaryHex: string;
  environment: ViewportEnvironment;
  onEnvironmentChange: (env: ViewportEnvironment) => void;
  driveActive: boolean;
  onDriveActiveChange: (active: boolean) => void;
}

// Deterministic snowy alpine terrain height (level start zone at origin)
function terrainHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  const spawnFlatten = THREE.MathUtils.smoothstep(dist, 4.5, 18);

  const hills =
    Math.sin(x * 0.042) * Math.cos(z * 0.038) * 3.4 +
    Math.sin((x + z) * 0.025) * 2.2 +
    Math.cos(x * 0.095 - z * 0.075) * 0.85;

  const bumps =
    Math.sin(x * 0.34) * Math.sin(z * 0.29) * 0.24 +
    Math.cos(x * 0.62 + z * 0.54) * 0.11;

  const rimFactor = THREE.MathUtils.smoothstep(dist, 82, 136);
  const rimHills = rimFactor * rimFactor * (14 + Math.sin(Math.atan2(z, x) * 5) * 3.5);

  return (hills + bumps) * spawnFlatten + rimHills;
}

export function BuggyViewport3D({
  bodyHex,
  secondaryHex,
  environment,
  onEnvironmentChange,
  driveActive,
  onDriveActiveChange,
}: BuggyViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [mph, setMph] = useState(0);
  const [autoTurn, setAutoTurn] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [webglError, setWebglError] = useState(false);

  // Refs synced for the render loop without recreating the WebGL scene
  const envRef = useRef<ViewportEnvironment>(environment);
  const driveRef = useRef<boolean>(driveActive);
  const autoTurnRef = useRef<boolean>(autoTurn);
  const onDriveChangeRef = useRef(onDriveActiveChange);
  const bodyMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const oliveMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const sceneControlRef = useRef<{
    applyEnvironment: (env: ViewportEnvironment) => void;
    applyDriveMode: (active: boolean) => void;
    applyAutoTurn: (enabled: boolean) => void;
    resetView: () => void;
  } | null>(null);

  useEffect(() => {
    onDriveChangeRef.current = onDriveActiveChange;
  }, [onDriveActiveChange]);

  useEffect(() => {
    if (bodyMatRef.current) {
      bodyMatRef.current.color.set(bodyHex);
    }
    if (oliveMatRef.current) {
      oliveMatRef.current.color.set(secondaryHex);
    }
  }, [bodyHex, secondaryHex]);

  useEffect(() => {
    envRef.current = environment;
    sceneControlRef.current?.applyEnvironment(environment);
  }, [environment]);

  useEffect(() => {
    driveRef.current = driveActive;
    sceneControlRef.current?.applyDriveMode(driveActive);
  }, [driveActive]);

  useEffect(() => {
    autoTurnRef.current = autoTurn;
    sceneControlRef.current?.applyAutoTurn(autoTurn);
  }, [autoTurn]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param) || '');
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const getSize = () => ({
      w: Math.max(1, mount.clientWidth),
      h: Math.max(1, mount.clientHeight),
    });

    const initialSize = getSize();
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initialSize.w, initialSize.h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const snowSkyColor = new THREE.Color(0xedf3f9);
    const studioWhiteColor = new THREE.Color(0xffffff);
    scene.background = snowSkyColor.clone();
    scene.fog = new THREE.FogExp2(0xedf3f9, 0.0082);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, initialSize.w / initialSize.h, 0.1, 360);
    camera.position.set(-2.95, 1.65, 5.1);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.86, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.minDistance = 2.6;
    controls.maxDistance = 16;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.autoRotate = autoTurnRef.current;
    controls.autoRotateSpeed = 0.65;

    // Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf3f7fc, 0xcad6e3, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e8, 2.15);
    keyLight.position.set(-18, 26, 18);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = isSoftwareGl ? 1024 : 2048;
    keyLight.shadow.mapSize.height = isSoftwareGl ? 1024 : 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 90;
    const d = 14;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.03;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const fillLight = new THREE.DirectionalLight(0xd6e4f2, 0.8);
    fillLight.position.set(12, 8, -10);
    scene.add(fillLight);

    // =========================================================================
    // SNOWY ALPINE LANDSCAPE (Terrain + Rocks + Pines + Studio Catcher)
    // =========================================================================
    const WORLD_SIZE = 280;
    const WORLD_BOUND = 122;

    const snowWorldGroup = new THREE.Group();
    scene.add(snowWorldGroup);

    const createSnowNoiseTexture = () => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#f3f7fc';
      ctx.fillRect(0, 0, size, size);

      for (let i = 0; i < 3000; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const v = 228 + Math.floor(Math.random() * 27);
        ctx.fillStyle = `rgb(${v},${v + 2 > 255 ? 255 : v + 2},255)`;
        ctx.fillRect(x, y, 2 + Math.random() * 6, 1 + Math.random() * 2);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(36, 36);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return tex;
    };

    const terrainSegs = 160;
    const terrainGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, terrainSegs, terrainSegs);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const colHigh = new THREE.Color(0xffffff);
    const colMid = new THREE.Color(0xf0f6fc);
    const colLow = new THREE.Color(0xd5e3f2);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = terrainHeightAt(vx, vz);
      posAttr.setY(i, vy);

      const t = THREE.MathUtils.clamp((vy + 3.5) / 10, 0, 1);
      tmpColor
        .copy(colLow)
        .lerp(colMid, Math.min(t * 1.4, 1))
        .lerp(colHigh, Math.max((t - 0.5) * 2, 0));
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      map: createSnowNoiseTexture(),
      vertexColors: true,
      roughness: 0.85,
      metalness: 0.02,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    snowWorldGroup.add(terrainMesh);

    // Rocks (InstancedMesh) + Collision Data
    const rockColliders: { x: number; z: number; radius: number }[] = [];
    {
      const rockGeo = new THREE.DodecahedronGeometry(1, 1);
      const rp = rockGeo.attributes.position;
      for (let i = 0; i < rp.count; i++) {
        const rx = rp.getX(i);
        const ry = rp.getY(i);
        const rz = rp.getZ(i);
        const n = 0.82 + 0.3 * Math.sin(rx * 3.1 + ry * 2.4 + rz * 4.2);
        rp.setXYZ(i, rx * n, ry * (ry > 0 ? n * 0.82 : n * 0.65), rz * n);
      }
      rockGeo.computeVertexNormals();

      const rockMat = new THREE.MeshStandardMaterial({
        color: 0x5d6773,
        roughness: 0.88,
        metalness: 0.06,
        flatShading: true,
      });

      const rockCount = 150;
      const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
      rockInst.castShadow = true;
      rockInst.receiveShadow = true;

      const capGeo = new THREE.DodecahedronGeometry(0.96, 1);
      const cp = capGeo.attributes.position;
      for (let i = 0; i < cp.count; i++) {
        const cx = cp.getX(i);
        const cy = cp.getY(i);
        const cz = cp.getZ(i);
        const n = 0.82 + 0.3 * Math.sin(cx * 3.1 + cy * 2.4 + cz * 4.2);
        cp.setXYZ(i, cx * n * 0.92, cy > 0 ? cy * n * 0.85 + 0.14 : -0.1, cz * n * 0.92);
      }
      capGeo.computeVertexNormals();

      const capMat = new THREE.MeshStandardMaterial({
        color: 0xf4f8fc,
        roughness: 0.82,
        metalness: 0.02,
        flatShading: true,
      });
      const capInst = new THREE.InstancedMesh(capGeo, capMat, rockCount);
      capInst.castShadow = true;
      capInst.receiveShadow = true;

      const dummy = new THREE.Object3D();
      const cTmp = new THREE.Color();
      let seed = 42;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      for (let i = 0; i < rockCount; i++) {
        const angle = rand() * Math.PI * 2;
        const radius = 10 + rand() * 105;
        const rx = Math.cos(angle) * radius;
        const rz = Math.sin(angle) * radius;
        const scale = 0.55 + rand() * 2.1;
        const groundY = terrainHeightAt(rx, rz);

        dummy.position.set(rx, groundY + scale * 0.28, rz);
        dummy.rotation.set(rand() * 0.35, rand() * Math.PI * 2, rand() * 0.35);
        dummy.scale.set(
          scale * (0.9 + rand() * 0.4),
          scale * (0.65 + rand() * 0.45),
          scale * (0.9 + rand() * 0.4)
        );
        dummy.updateMatrix();

        rockInst.setMatrixAt(i, dummy.matrix);
        capInst.setMatrixAt(i, dummy.matrix);

        const shade = 0.85 + rand() * 0.3;
        cTmp.setRGB(0.36 * shade, 0.4 * shade, 0.45 * shade);
        rockInst.setColorAt(i, cTmp);
        rockColliders.push({ x: rx, z: rz, radius: scale * 0.92 });
      }

      rockInst.instanceMatrix.needsUpdate = true;
      if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
      rockInst.computeBoundingSphere();
      capInst.instanceMatrix.needsUpdate = true;
      capInst.computeBoundingSphere();

      snowWorldGroup.add(rockInst);
      snowWorldGroup.add(capInst);
    }

    // Alpine Pine Trees on Outer Hills
    {
      const treeCount = 95;
      const trunkGeo = new THREE.CylinderGeometry(0.16, 0.28, 2.2, 7);
      trunkGeo.translate(0, 1.1, 0);
      const trunkInst = new THREE.InstancedMesh(
        trunkGeo,
        new THREE.MeshStandardMaterial({ color: 0x47382b, roughness: 0.92 }),
        treeCount
      );
      trunkInst.castShadow = true;

      const foliageGeo = new THREE.ConeGeometry(1.55, 5.2, 7);
      foliageGeo.translate(0, 4.1, 0);
      const foliageInst = new THREE.InstancedMesh(
        foliageGeo,
        new THREE.MeshStandardMaterial({ color: 0x2f4538, roughness: 0.84, flatShading: true }),
        treeCount
      );
      foliageInst.castShadow = true;
      foliageInst.receiveShadow = true;

      const snowCapGeo = new THREE.ConeGeometry(1.25, 3.0, 7);
      snowCapGeo.translate(0, 5.15, 0);
      const snowCapInst = new THREE.InstancedMesh(
        snowCapGeo,
        new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.8, flatShading: true }),
        treeCount
      );
      snowCapInst.receiveShadow = true;

      const dummy = new THREE.Object3D();
      const cTmp = new THREE.Color();
      let seed = 1337;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      for (let i = 0; i < treeCount; i++) {
        const angle = rand() * Math.PI * 2;
        const r = 28 + rand() * 88;
        const tx = Math.cos(angle) * r;
        const tz = Math.sin(angle) * r;
        const ty = terrainHeightAt(tx, tz);
        const sc = 0.8 + rand() * 0.95;

        dummy.position.set(tx, ty - 0.15, tz);
        dummy.rotation.set(0, rand() * Math.PI * 2, 0);
        dummy.scale.set(sc, sc * (0.9 + rand() * 0.25), sc);
        dummy.updateMatrix();

        trunkInst.setMatrixAt(i, dummy.matrix);
        foliageInst.setMatrixAt(i, dummy.matrix);
        snowCapInst.setMatrixAt(i, dummy.matrix);

        const gShade = 0.85 + rand() * 0.3;
        cTmp.setRGB(0.18 * gShade, 0.27 * gShade, 0.22 * gShade);
        foliageInst.setColorAt(i, cTmp);
      }

      trunkInst.instanceMatrix.needsUpdate = true;
      foliageInst.instanceMatrix.needsUpdate = true;
      if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
      snowCapInst.instanceMatrix.needsUpdate = true;
      trunkInst.computeBoundingSphere();
      foliageInst.computeBoundingSphere();
      snowCapInst.computeBoundingSphere();

      snowWorldGroup.add(trunkInst);
      snowWorldGroup.add(foliageInst);
      snowWorldGroup.add(snowCapInst);
    }

    // White Studio Floor Shadow Catcher
    const studioGroup = new THREE.Group();
    studioGroup.visible = false;
    scene.add(studioGroup);

    const studioFloorGeo = new THREE.CircleGeometry(24, 96);
    studioFloorGeo.rotateX(-Math.PI / 2);
    const studioFloor = new THREE.Mesh(
      studioFloorGeo,
      new THREE.ShadowMaterial({ color: 0x111315, opacity: 0.14 })
    );
    studioFloor.receiveShadow = true;
    studioGroup.add(studioFloor);

    // =========================================================================
    // RECON BUGGY PROCEDURAL 3D RIG
    // =========================================================================
    const buggyRoot = new THREE.Group();
    const chassisGroup = new THREE.Group();
    buggyRoot.add(chassisGroup);
    scene.add(buggyRoot);

    const bronzeMat = new THREE.MeshPhysicalMaterial({
      color: bodyHex,
      metalness: 0.65,
      roughness: 0.36,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    });
    bodyMatRef.current = bronzeMat;

    const oliveMat = new THREE.MeshStandardMaterial({
      color: secondaryHex,
      metalness: 0.28,
      roughness: 0.48,
    });
    oliveMatRef.current = oliveMat;

    const charcoalMat = new THREE.MeshStandardMaterial({
      color: 0x202224,
      metalness: 0.14,
      roughness: 0.74,
    });
    const tireRubberMat = new THREE.MeshStandardMaterial({
      color: 0x111214,
      metalness: 0.04,
      roughness: 0.88,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x16181a,
      metalness: 0.78,
      roughness: 0.3,
    });
    const tanLeatherMat = new THREE.MeshStandardMaterial({
      color: 0xb3885b,
      metalness: 0.05,
      roughness: 0.66,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xb8bdb8,
      metalness: 0.92,
      roughness: 0.2,
    });
    const windshieldMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c2220,
      metalness: 0.08,
      roughness: 0.08,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const tailLedMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe6edf5,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const redMarkerMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 1.35,
      roughness: 0.25,
    });
    const frontLedMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xfff5e0,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });

    const createStrut = (p1: THREE.Vector3, p2: THREE.Vector3, radius: number, mat: THREE.Material) => {
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();
      const geo = new THREE.CylinderGeometry(radius, radius, len, 12);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(p1).addScaledVector(dir, 0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return mesh;
    };

    const extrudeSideProfile = (
      points: [number, number][],
      depth: number,
      bevelSize: number,
      mat: THREE.Material
    ) => {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        shape.lineTo(points[i][0], points[i][1]);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: bevelSize > 0,
        bevelThickness: bevelSize,
        bevelSize,
        bevelSegments: 2,
      });
      geo.translate(0, 0, -depth / 2);
      return new THREE.Mesh(geo, mat);
    };

    // Chassis Tub & Rocker Pods
    chassisGroup.add(
      extrudeSideProfile(
        [
          [-1.38, 0.92],
          [-0.78, 0.70],
          [0.82, 0.70],
          [1.36, 1.04],
          [1.76, 1.12],
          [1.76, 1.24],
          [0.88, 1.24],
          [0.48, 0.80],
          [-0.30, 0.80],
          [-0.72, 1.06],
          [-1.38, 1.02],
        ],
        1.12,
        0.02,
        charcoalMat
      )
    );

    [-1, 1].forEach((side) => {
      const podGroup = new THREE.Group();
      podGroup.add(
        extrudeSideProfile(
          [
            [-0.42, 0.56],
            [-0.28, 0.46],
            [0.44, 0.46],
            [0.54, 0.56],
            [0.54, 0.72],
            [-0.42, 0.72],
          ],
          0.14,
          0.02,
          charcoalMat
        )
      );

      for (let r = 0; r < 3; r++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.025), oliveMat);
        rib.position.set(0.18, 0.52 + r * 0.045, side * 0.072);
        podGroup.add(rib);
      }

      [-0.22, 0.06, 0.34].forEach((lx) => {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.08), charcoalMat);
        cap.position.set(lx, 0.735, side * 0.01);
        podGroup.add(cap);
      });

      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.018), redMarkerMat);
      marker.position.set(0.39, 0.55, side * 0.075);
      podGroup.add(marker);

      podGroup.position.z = side * 0.58;
      chassisGroup.add(podGroup);
    });

    // Bronze Hood, V-Sill Frame & Rear Haunches
    chassisGroup.add(
      extrudeSideProfile(
        [
          [-1.48, 1.07],
          [-0.64, 1.12],
          [-0.58, 1.21],
          [-1.46, 1.13],
        ],
        0.96,
        0.022,
        bronzeMat
      )
    );

    const frontLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.74), frontLedMat);
    frontLedBar.position.set(-1.48, 1.08, 0);
    chassisGroup.add(frontLedBar);

    [-1, 1].forEach((side) => {
      const frameRail = extrudeSideProfile(
        [
          [-0.78, 1.15],
          [-0.30, 0.74],
          [0.52, 0.74],
          [0.98, 1.18],
          [1.86, 1.18],
          [1.84, 1.28],
          [1.04, 1.32],
          [0.88, 1.26],
          [0.48, 0.83],
          [-0.25, 0.83],
          [-0.66, 1.21],
        ],
        0.13,
        0.022,
        bronzeMat
      );
      frameRail.position.z = side * 0.59;
      chassisGroup.add(frameRail);

      const rearFlare = extrudeSideProfile(
        [
          [0.84, 1.27],
          [1.85, 1.18],
          [1.83, 1.29],
          [1.05, 1.46],
          [0.82, 1.46],
        ],
        0.28,
        0.022,
        bronzeMat
      );
      rearFlare.position.z = side * 0.47;
      chassisGroup.add(rearFlare);
    });

    // Olive Roof, Sail Panels & Rear Deck
    chassisGroup.add(
      extrudeSideProfile(
        [
          [-0.52, 1.27],
          [-0.02, 1.66],
          [0.86, 1.66],
          [1.04, 1.44],
          [0.84, 1.44],
          [0.72, 1.58],
          [-0.02, 1.58],
          [-0.46, 1.24],
        ],
        1.12,
        0.022,
        oliveMat
      )
    );

    [-1, 1].forEach((side) => {
      const sailPanel = extrudeSideProfile(
        [
          [0.44, 0.84],
          [0.82, 1.20],
          [0.98, 1.44],
          [0.78, 1.60],
          [0.48, 1.60],
          [0.48, 0.90],
        ],
        0.1,
        0.018,
        oliveMat
      );
      sailPanel.position.z = side * 0.56;
      chassisGroup.add(sailPanel);

      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.02), steelMat);
      latch.position.set(0.54, 1.26, side * 0.625);
      chassisGroup.add(latch);

      chassisGroup.add(
        createStrut(
          new THREE.Vector3(-0.63, 1.19, side * 0.56),
          new THREE.Vector3(-0.02, 1.63, side * 0.55),
          0.036,
          oliveMat
        )
      );
    });

    const ws = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.04), windshieldMat);
    ws.position.set(-0.31, 1.41, 0);
    ws.rotation.order = 'YXZ';
    ws.rotation.y = -Math.PI / 2;
    ws.rotation.x = -0.92;
    chassisGroup.add(ws);

    chassisGroup.add(
      extrudeSideProfile(
        [
          [0.92, 1.28],
          [1.82, 1.22],
          [1.80, 1.30],
          [1.02, 1.44],
        ],
        0.68,
        0.015,
        oliveMat
      )
    );

    // Roof Intake Scoop & Tail Lights
    chassisGroup.add(
      extrudeSideProfile(
        [
          [0.34, 1.66],
          [1.06, 1.66],
          [1.04, 1.72],
          [0.76, 1.73],
          [0.64, 1.80],
          [0.36, 1.80],
        ],
        0.54,
        0.015,
        charcoalMat
      )
    );

    const scoopIntake = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.085, 0.44), tireRubberMat);
    scoopIntake.position.set(0.35, 1.73, 0);
    chassisGroup.add(scoopIntake);

    [-1, 1].forEach((side) => {
      const cornerLed = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, 0.08), tailLedMat);
      cornerLed.position.set(1.86, 1.23, side * 0.56);
      chassisGroup.add(cornerLed);
    });

    const rearRedBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.94), redMarkerMat);
    rearRedBar.position.set(1.86, 1.22, 0);
    chassisGroup.add(rearRedBar);

    // Interior Seats, Steering & Grab Bars
    [-1, 1].forEach((side) => {
      const seatGroup = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.4), tanLeatherMat);
      base.position.set(0.14, 0.84, 0);
      base.rotation.z = -0.18;
      seatGroup.add(base);

      const shell = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 0.42), charcoalMat);
      shell.position.set(0.32, 1.13, 0);
      shell.rotation.z = -0.28;
      seatGroup.add(shell);

      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.34), tanLeatherMat);
      cushion.position.set(0.28, 1.13, 0);
      cushion.rotation.z = -0.28;
      seatGroup.add(cushion);

      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.24), tanLeatherMat);
      headrest.position.set(0.38, 1.44, 0);
      headrest.rotation.z = -0.22;
      seatGroup.add(headrest);

      seatGroup.position.z = side * 0.27;
      chassisGroup.add(seatGroup);

      chassisGroup.add(
        createStrut(
          new THREE.Vector3(-0.36, 1.05, side * 0.5),
          new THREE.Vector3(0.24, 0.82, side * 0.5),
          0.024,
          tanLeatherMat
        )
      );
    });

    chassisGroup.add(
      createStrut(
        new THREE.Vector3(-0.46, 1.03, 0.27),
        new THREE.Vector3(-0.18, 1.1, 0.27),
        0.022,
        steelMat
      )
    );

    const steeringWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.018, 12, 28),
      charcoalMat
    );
    steeringWheel.position.set(-0.17, 1.1, 0.27);
    steeringWheel.rotation.y = Math.PI / 2;
    steeringWheel.rotation.x = 0.24;
    chassisGroup.add(steeringWheel);

    // 4 Independent Wheel Assemblies + Articulating Suspension Links
    const createWheelMesh = (isLeftSide: boolean) => {
      const wheelSpin = new THREE.Group();
      const tireWidth = 0.38;
      const carcassRadius = 0.495;
      const rimRadius = 0.245;

      const carcassGeo = new THREE.CylinderGeometry(carcassRadius, carcassRadius, tireWidth - 0.04, 36);
      carcassGeo.rotateX(Math.PI / 2);
      wheelSpin.add(new THREE.Mesh(carcassGeo, tireRubberMat));

      const shoulderGeo = new THREE.TorusGeometry(0.415, 0.088, 14, 36);
      const outerShoulder = new THREE.Mesh(shoulderGeo, tireRubberMat);
      outerShoulder.position.z = (isLeftSide ? 1 : -1) * 0.098;
      wheelSpin.add(outerShoulder);

      const innerShoulder = new THREE.Mesh(shoulderGeo, tireRubberMat);
      innerShoulder.position.z = (isLeftSide ? -1 : 1) * 0.098;
      wheelSpin.add(innerShoulder);

      const lugCount = 22;
      const lugGeo = new THREE.BoxGeometry(0.082, 0.056, 0.175);
      const sideLugGeo = new THREE.BoxGeometry(0.072, 0.095, 0.055);
      for (let i = 0; i < lugCount; i++) {
        const angle = (i / lugCount) * Math.PI * 2;
        [-1, 1].forEach((side) => {
          const offsetAngle = angle + (side === 1 ? 0.07 : 0);
          const r = 0.518;
          const lug = new THREE.Mesh(lugGeo, tireRubberMat);
          lug.position.set(
            Math.cos(offsetAngle) * r,
            Math.sin(offsetAngle) * r,
            side * 0.095
          );
          lug.rotation.z = offsetAngle + Math.PI / 2;
          lug.rotation.y = side * 0.28;
          wheelSpin.add(lug);

          const shoulderTooth = new THREE.Mesh(sideLugGeo, tireRubberMat);
          shoulderTooth.position.set(
            Math.cos(offsetAngle) * 0.485,
            Math.sin(offsetAngle) * 0.485,
            side * 0.178
          );
          shoulderTooth.rotation.z = offsetAngle + Math.PI / 2;
          wheelSpin.add(shoulderTooth);
        });
      }

      const barrelGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, tireWidth * 0.82, 28);
      barrelGeo.rotateX(Math.PI / 2);
      wheelSpin.add(new THREE.Mesh(barrelGeo, rimMat));

      const beadlock = new THREE.Mesh(
        new THREE.TorusGeometry(rimRadius - 0.01, 0.02, 10, 28),
        rimMat
      );
      beadlock.position.z = (isLeftSide ? 1 : -1) * 0.145;
      wheelSpin.add(beadlock);

      const hubGeo = new THREE.CylinderGeometry(0.085, 0.1, 0.12, 18);
      hubGeo.rotateX(Math.PI / 2);
      const hub = new THREE.Mesh(hubGeo, charcoalMat);
      hub.position.z = (isLeftSide ? 1 : -1) * 0.06;
      wheelSpin.add(hub);

      const boltGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8);
      boltGeo.rotateX(Math.PI / 2);
      for (let b = 0; b < 8; b++) {
        const ba = (b / 8) * Math.PI * 2;
        const bolt = new THREE.Mesh(boltGeo, steelMat);
        bolt.position.set(
          Math.cos(ba) * 0.065,
          Math.sin(ba) * 0.065,
          (isLeftSide ? 1 : -1) * 0.115
        );
        wheelSpin.add(bolt);
      }

      return wheelSpin;
    };

    interface DynamicArm {
      armPivot: THREE.Group;
      innerMount: THREE.Vector3;
      restLen: number;
    }

    const createDynamicArm = (
      innerMount: THREE.Vector3,
      outerRest: THREE.Vector3,
      radius: number,
      mat: THREE.Material
    ): DynamicArm => {
      const armPivot = new THREE.Group();
      armPivot.position.copy(innerMount);
      const restDir = new THREE.Vector3().subVectors(outerRest, innerMount);
      const restLen = restDir.length();
      const geo = new THREE.CylinderGeometry(radius, radius, restLen, 10);
      geo.translate(0, restLen * 0.5, 0);
      armPivot.add(new THREE.Mesh(geo, mat));
      chassisGroup.add(armPivot);
      return { armPivot, innerMount, restLen };
    };

    const wheelUnits = [
      { id: 'FL', x: -1.37, z: 0.935, isFront: true, isLeft: true },
      { id: 'FR', x: -1.37, z: -0.935, isFront: true, isLeft: false },
      { id: 'RL', x: 1.37, z: 0.935, isFront: false, isLeft: true },
      { id: 'RR', x: 1.37, z: -0.935, isFront: false, isLeft: false },
    ].map((spec) => {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(spec.x, 0.56, spec.z);
      buggyRoot.add(steerPivot);

      const spinGroup = createWheelMesh(spec.isLeft);
      steerPivot.add(spinGroup);

      const side = spec.isLeft ? 1 : -1;
      const arms: DynamicArm[] = [];
      if (spec.isFront) {
        const hubUpper = new THREE.Vector3(-1.37, 0.69, side * 0.77);
        const hubLower = new THREE.Vector3(-1.37, 0.49, side * 0.77);
        const shockLower = new THREE.Vector3(-1.33, 0.56, side * 0.7);
        arms.push(createDynamicArm(new THREE.Vector3(-0.88, 0.76, side * 0.36), hubUpper, 0.022, steelMat));
        arms.push(createDynamicArm(new THREE.Vector3(-1.12, 0.78, side * 0.36), hubUpper, 0.022, steelMat));
        arms.push(createDynamicArm(new THREE.Vector3(-0.74, 0.54, side * 0.36), hubLower, 0.026, steelMat));
        arms.push(createDynamicArm(new THREE.Vector3(-1.08, 0.54, side * 0.36), hubLower, 0.026, steelMat));
        arms.push(createDynamicArm(new THREE.Vector3(-1.14, 1.04, side * 0.44), shockLower, 0.032, charcoalMat));
      } else {
        const hubRearLow = new THREE.Vector3(1.37, 0.54, side * 0.76);
        const hubRearUp = new THREE.Vector3(1.37, 0.68, side * 0.74);
        arms.push(createDynamicArm(new THREE.Vector3(0.56, 0.52, side * 0.44), hubRearLow, 0.026, steelMat));
        arms.push(createDynamicArm(new THREE.Vector3(0.78, 0.86, side * 0.42), hubRearUp, 0.022, charcoalMat));
      }

      return {
        ...spec,
        steerPivot,
        spinGroup,
        arms,
        wheelOffsetY: 0,
        wheelVelY: 0,
        contacting: true,
      };
    });

    buggyRoot.traverse((child) => {
      if (child instanceof THREE.Mesh && !child.material.transparent) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    // =========================================================================
    // SNOW SPRAY PARTICLES BEHIND TIRES
    // =========================================================================
    const SNOW_COUNT = 260;
    const snowGeo = new THREE.IcosahedronGeometry(0.09, 0);
    const snowMesh = new THREE.InstancedMesh(
      snowGeo,
      new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.9 }),
      SNOW_COUNT
    );
    snowMesh.frustumCulled = false;
    snowMesh.receiveShadow = true;
    scene.add(snowMesh);

    const snowParticles = Array.from({ length: SNOW_COUNT }, () => ({
      x: 0,
      y: -50,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1,
      baseScale: 0.5,
    }));
    let snowCursor = 0;

    const _pDummy = new THREE.Object3D();
    for (let i = 0; i < SNOW_COUNT; i++) {
      _pDummy.position.set(0, -50, 0);
      _pDummy.scale.setScalar(0.001);
      _pDummy.updateMatrix();
      snowMesh.setMatrixAt(i, _pDummy.matrix);
    }
    snowMesh.instanceMatrix.needsUpdate = true;

    const emitSnowParticle = (
      wx: number,
      wy: number,
      wz: number,
      vx: number,
      vy: number,
      vz: number,
      scale: number
    ) => {
      const p = snowParticles[snowCursor];
      snowCursor = (snowCursor + 1) % SNOW_COUNT;
      p.x = wx;
      p.y = wy;
      p.z = wz;
      p.vx = vx;
      p.vy = vy;
      p.vz = vz;
      p.maxLife = 0.45 + Math.random() * 0.45;
      p.life = p.maxLife;
      p.baseScale = scale;
    };

    // =========================================================================
    // PHYSICS & INTERACTIVE STATE
    // =========================================================================
    const keys: Record<string, boolean> = {};
    const driveState = {
      x: 0,
      y: 0,
      z: 0,
      velY: 0,
      heading: 0,
      speed: 0,
      steerAngle: 0,
      wheelRoll: 0,
      pitch: 0,
      roll: 0,
    };

    const _upAxis = new THREE.Vector3(0, 1, 0);
    const _armDir = new THREE.Vector3();
    const _targetEnd = new THREE.Vector3();
    const _chaseCamPos = new THREE.Vector3();
    const _chaseTarget = new THREE.Vector3();

    const applyEnvironment = (env: ViewportEnvironment) => {
      const snowActive = env === 'snow';
      snowWorldGroup.visible = snowActive;
      snowMesh.visible = snowActive;
      studioGroup.visible = !snowActive;

      if (snowActive) {
        scene.background = snowSkyColor.clone();
        scene.fog = new THREE.FogExp2(0xedf3f9, 0.0082);
        hemiLight.groundColor.setHex(0xcad6e3);
      } else {
        scene.background = studioWhiteColor.clone();
        scene.fog = new THREE.FogExp2(0xffffff, 0.015);
        hemiLight.groundColor.setHex(0xe8e5df);
        driveState.x = 0;
        driveState.y = 0;
        driveState.z = 0;
        driveState.velY = 0;
        driveState.speed = 0;
        driveState.steerAngle = 0;
        driveState.pitch = 0;
        driveState.roll = 0;
        driveState.heading = 0;
      }
    };

    const applyDriveMode = (active: boolean) => {
      controls.enabled = !active;
      if (active) {
        controls.autoRotate = false;
      } else {
        controls.autoRotate = autoTurnRef.current;
        controls.target.set(driveState.x, driveState.y + 0.86, driveState.z);
      }
    };

    const applyAutoTurn = (enabled: boolean) => {
      if (!driveRef.current) {
        controls.autoRotate = enabled;
      }
    };

    const resetView = () => {
      camera.position.set(driveState.x - 2.95, driveState.y + 1.65, driveState.z + 5.1);
      controls.target.set(driveState.x, driveState.y + 0.86, driveState.z);
      controls.update();
    };

    sceneControlRef.current = { applyEnvironment, applyDriveMode, applyAutoTurn, resetView };
    applyEnvironment(envRef.current);
    applyDriveMode(driveRef.current);

    let idleTimer: number | null = null;
    controls.addEventListener('start', () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      controls.autoRotate = false;
    });
    controls.addEventListener('end', () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      if (!driveRef.current && autoTurnRef.current) {
        idleTimer = window.setTimeout(() => {
          controls.autoRotate = true;
        }, 2200);
      }
    });

    const DRIVE_KEY_CODES = new Set([
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'KeyW',
      'KeyS',
      'KeyA',
      'KeyD',
    ]);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!DRIVE_KEY_CODES.has(e.code)) return;
      // Only intercept keys when Drive mode is active or user isn't typing in a form field
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!driveRef.current) return;

      e.preventDefault();
      keys[e.code] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (DRIVE_KEY_CODES.has(e.code)) {
        keys[e.code] = false;
      }
    };

    const handleBlur = () => {
      Object.keys(keys).forEach((k) => {
        keys[k] = false;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    const resizeObserver = new ResizeObserver(() => {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    });
    resizeObserver.observe(mount);

    const TIRE_RADIUS = 0.56;
    const WHEELBASE = 2.74;
    const TRACK_WIDTH = 1.87;
    let lastDisplayedMph = -1;

    const updatePhysics = (dt: number) => {
      const isSnow = envRef.current === 'snow';
      const driving = driveRef.current;

      const throttle = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
      const steerInput = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);

      const maxSpeed = 24.5;
      const maxReverse = -7.5;

      if (driving) {
        if (throttle > 0) {
          if (driveState.speed < 0) {
            driveState.speed += 14.0 * dt;
          } else {
            const speedRatio = Math.min(driveState.speed / maxSpeed, 1);
            const accel = 5.6 * (1 - 0.58 * speedRatio);
            driveState.speed = Math.min(maxSpeed, driveState.speed + accel * dt);
          }
        } else if (throttle < 0) {
          if (driveState.speed > 0.3) {
            driveState.speed = Math.max(0, driveState.speed - 14.5 * dt);
          } else {
            driveState.speed = Math.max(maxReverse, driveState.speed - 4.2 * dt);
          }
        } else {
          const drag = 1.65 * dt;
          if (Math.abs(driveState.speed) <= drag) driveState.speed = 0;
          else driveState.speed -= Math.sign(driveState.speed) * drag;
        }

        const speedSteerScale = 1 - 0.35 * Math.min(Math.abs(driveState.speed) / maxSpeed, 1);
        const targetSteer = steerInput * 0.44 * speedSteerScale;
        driveState.steerAngle = THREE.MathUtils.damp(driveState.steerAngle, targetSteer, 7.5, dt);

        if (Math.abs(driveState.speed) > 0.05) {
          const yawRate = (driveState.speed / WHEELBASE) * Math.tan(driveState.steerAngle);
          driveState.heading += yawRate * dt;
        }
      } else {
        driveState.speed = THREE.MathUtils.damp(driveState.speed, 0, 4, dt);
        driveState.steerAngle = THREE.MathUtils.damp(driveState.steerAngle, 0, 6, dt);
      }

      const fwdX = -Math.cos(driveState.heading);
      const fwdZ = Math.sin(driveState.heading);

      let nextX = driveState.x + fwdX * driveState.speed * dt;
      let nextZ = driveState.z + fwdZ * driveState.speed * dt;

      const distFromCenter = Math.hypot(nextX, nextZ);
      if (distFromCenter > WORLD_BOUND) {
        const clampScale = WORLD_BOUND / distFromCenter;
        nextX *= clampScale;
        nextZ *= clampScale;
        driveState.speed *= 0.85;
      }

      if (isSnow) {
        const vehicleRadius = 1.45;
        for (let i = 0; i < rockColliders.length; i++) {
          const rc = rockColliders[i];
          const dx = nextX - rc.x;
          const dz = nextZ - rc.z;
          const minDist = vehicleRadius + rc.radius;
          const distSq = dx * dx + dz * dz;
          if (distSq < minDist * minDist && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = minDist - dist;
            nextX += (dx / dist) * push;
            nextZ += (dz / dist) * push;
            driveState.speed *= 0.65;
          }
        }
      }

      driveState.x = nextX;
      driveState.z = nextZ;
      driveState.wheelRoll += (driveState.speed * dt) / TIRE_RADIUS;

      const cosH = Math.cos(driveState.heading);
      const sinH = Math.sin(driveState.heading);

      let sumTargetChassisY = 0;
      let frontLeftY = 0;
      let frontRightY = 0;
      let rearLeftY = 0;
      let rearRightY = 0;

      for (let i = 0; i < wheelUnits.length; i++) {
        const w = wheelUnits[i];
        const wx = driveState.x + w.x * cosH + w.z * sinH;
        const wz = driveState.z - w.x * sinH + w.z * cosH;

        const groundY = isSnow ? terrainHeightAt(wx, wz) : 0;
        const desiredHubWorldY = groundY + TIRE_RADIUS;
        sumTargetChassisY += groundY;

        const chassisMountWorldY = driveState.y + TIRE_RADIUS;
        const targetLocalOffset = THREE.MathUtils.clamp(
          desiredHubWorldY - chassisMountWorldY,
          -0.25,
          0.3
        );

        const springForce = (targetLocalOffset - w.wheelOffsetY) * 145;
        const damperForce = -w.wheelVelY * 14;
        w.wheelVelY += (springForce + damperForce) * dt;
        w.wheelOffsetY = THREE.MathUtils.clamp(w.wheelOffsetY + w.wheelVelY * dt, -0.26, 0.32);

        const minLocalOffset = desiredHubWorldY - chassisMountWorldY;
        if (w.wheelOffsetY < minLocalOffset) {
          w.wheelOffsetY = minLocalOffset;
          if (w.wheelVelY < 0) w.wheelVelY = 0;
        }

        w.contacting = Math.abs(w.wheelOffsetY - minLocalOffset) < 0.08;
        w.steerPivot.position.y = TIRE_RADIUS + w.wheelOffsetY;
        w.steerPivot.rotation.y = w.isFront ? driveState.steerAngle : 0;
        w.spinGroup.rotation.z = driveState.wheelRoll;

        if (w.id === 'FL') frontLeftY = groundY;
        else if (w.id === 'FR') frontRightY = groundY;
        else if (w.id === 'RL') rearLeftY = groundY;
        else if (w.id === 'RR') rearRightY = groundY;

        if (isSnow && w.contacting && Math.abs(driveState.speed) > 1.2) {
          const absSpd = Math.abs(driveState.speed);
          const emitProb = Math.min(0.95, absSpd / 14) * (w.isFront ? 0.35 : 0.9);
          if (Math.random() < emitProb) {
            const sprayCount = absSpd > 10 && !w.isFront ? 2 : 1;
            const tireSign = driveState.speed >= 0 ? -1 : 1;
            for (let s = 0; s < sprayCount; s++) {
              const backOffset = tireSign * 0.42;
              const px = wx + fwdX * backOffset + (Math.random() - 0.5) * 0.24;
              const pz = wz + fwdZ * backOffset + (Math.random() - 0.5) * 0.24;
              const py = groundY + 0.14 + Math.random() * 0.14;

              const kickBack = tireSign * (absSpd * 0.45 + 1.4 + Math.random() * 2.4);
              const vx = fwdX * kickBack + (Math.random() - 0.5) * 1.6;
              const vz = fwdZ * kickBack + (Math.random() - 0.5) * 1.6;
              const vy = 1.1 + absSpd * 0.12 + Math.random() * 1.5;

              emitSnowParticle(px, py, pz, vx, vy, vz, 0.7 + Math.random() * 1.2);
            }
          }
        }
      }

      const avgGroundY = sumTargetChassisY * 0.25;
      if (driveState.y > avgGroundY + 0.02) {
        driveState.velY -= 12.5 * dt;
      }
      const chassisSpring = (avgGroundY - driveState.y) * 52;
      const chassisDamper = -driveState.velY * 9.5;
      driveState.velY += (chassisSpring + chassisDamper) * dt;
      driveState.y += driveState.velY * dt;
      if (driveState.y < avgGroundY - 0.22) {
        driveState.y = avgGroundY - 0.22;
        if (driveState.velY < 0) driveState.velY = 0;
      }

      const frontAvgY = (frontLeftY + frontRightY) * 0.5;
      const rearAvgY = (rearLeftY + rearRightY) * 0.5;
      const leftAvgY = (frontLeftY + rearLeftY) * 0.5;
      const rightAvgY = (frontRightY + rearRightY) * 0.5;

      const terrainPitch = Math.atan2(frontAvgY - rearAvgY, WHEELBASE);
      const terrainRoll = Math.atan2(leftAvgY - rightAvgY, TRACK_WIDTH);

      const accelSquat = driving && throttle > 0 ? -0.028 : driving && throttle < 0 ? 0.035 : 0;
      const cornerLean = -driveState.steerAngle * Math.min(Math.abs(driveState.speed) / 14, 1) * 0.09;

      driveState.pitch = THREE.MathUtils.damp(driveState.pitch, -(terrainPitch + accelSquat), 8, dt);
      driveState.roll = THREE.MathUtils.damp(driveState.roll, -(terrainRoll + cornerLean), 8, dt);

      buggyRoot.position.set(driveState.x, driveState.y, driveState.z);
      buggyRoot.rotation.y = driveState.heading;
      chassisGroup.rotation.z = driveState.pitch;
      chassisGroup.rotation.x = driveState.roll;

      for (let i = 0; i < wheelUnits.length; i++) {
        const w = wheelUnits[i];
        const side = w.isLeft ? 1 : -1;
        for (let a = 0; a < w.arms.length; a++) {
          const arm = w.arms[a];
          const targetY =
            (w.isFront
              ? a < 2
                ? 0.69
                : a < 4
                ? 0.49
                : 0.56
              : a === 0
              ? 0.54
              : 0.68) + w.wheelOffsetY;
          const targetZ = w.isFront ? (a === 4 ? side * 0.7 : side * 0.77) : side * 0.75;
          _targetEnd.set(w.x, targetY, targetZ);
          _armDir.subVectors(_targetEnd, arm.innerMount);
          const dist = _armDir.length();
          if (dist > 0.001) {
            arm.armPivot.quaternion.setFromUnitVectors(_upAxis, _armDir.divideScalar(dist));
            arm.armPivot.scale.set(1, dist / arm.restLen, 1);
          }
        }
      }

      for (let i = 0; i < SNOW_COUNT; i++) {
        const p = snowParticles[i];
        if (p.life > 0) {
          p.life -= dt;
          p.vy -= 7.8 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          p.vx *= 1 - 1.2 * dt;
          p.vz *= 1 - 1.2 * dt;

          const ratio = Math.max(0, p.life / p.maxLife);
          const sc = p.baseScale * Math.sin(ratio * Math.PI);
          _pDummy.position.set(p.x, p.y, p.z);
          _pDummy.rotation.set(p.life * 4, p.life * 3, 0);
          _pDummy.scale.setScalar(Math.max(0.001, sc));
        } else {
          _pDummy.position.set(0, -50, 0);
          _pDummy.scale.setScalar(0.001);
        }
        _pDummy.updateMatrix();
        snowMesh.setMatrixAt(i, _pDummy.matrix);
      }
      snowMesh.instanceMatrix.needsUpdate = true;

      keyLight.position.set(driveState.x - 16, driveState.y + 26, driveState.z + 16);
      keyLight.target.position.set(driveState.x, driveState.y, driveState.z);

      const nextMph = Math.round(Math.abs(driveState.speed) * 2.23694);
      if (nextMph !== lastDisplayedMph) {
        lastDisplayedMph = nextMph;
        setMph(nextMph);
      }
    };

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const animate = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      updatePhysics(delta);

      if (driveRef.current) {
        const fwdX = -Math.cos(driveState.heading);
        const fwdZ = Math.sin(driveState.heading);
        const speedPullback = Math.min(Math.abs(driveState.speed) / 24.5, 1) * 1.4;
        const followDist = 5.4 + speedPullback;

        const camX = driveState.x - fwdX * followDist;
        const camZ = driveState.z - fwdZ * followDist;
        const groundUnderCam = envRef.current === 'snow' ? terrainHeightAt(camX, camZ) : 0;
        const camY = Math.max(driveState.y + 2.25, groundUnderCam + 1.15);

        _chaseCamPos.set(camX, camY, camZ);
        _chaseTarget.set(
          driveState.x + fwdX * 1.5,
          driveState.y + 1.05,
          driveState.z + fwdZ * 1.5
        );

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _chaseCamPos.x, 5.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _chaseCamPos.y, 5.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _chaseCamPos.z, 5.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _chaseTarget.x, 7.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _chaseTarget.y, 7.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _chaseTarget.z, 7.5, delta);
        camera.lookAt(controls.target);
      } else {
        controls.update();
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        frameId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Support Escape to exit expanded or Drive mode cleanly
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isExpanded) setIsExpanded(false);
        if (driveActive) onDriveActiveChange(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isExpanded, driveActive, onDriveActiveChange]);

  return (
    <div
      ref={containerRef}
      className={
        isExpanded
          ? 'fixed inset-0 z-50 bg-[#EDF3F9]'
          : 'relative w-full h-[460px] lg:h-full lg:min-h-[540px] rounded-lg border border-[#D5DCE4] overflow-hidden bg-[#EDF3F9]'
      }
    >
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        aria-label="Interactive 3D Kestrel Recon vehicle viewport"
        className={`w-full h-full touch-none ${driveActive ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}`}
      />

      {/* WebGL unavailable fallback */}
      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white text-[#111315]">
          <p className="font-display text-lg font-semibold">3D WebGL Viewport Unavailable</p>
          <p className="mt-1 text-sm text-[#4F5652] max-w-sm">
            Enable hardware acceleration or WebGL to inspect and drive the Kestrel Recon 3D model.
          </p>
        </div>
      )}

      {/* Top-right expand / fullscreen toggle */}
      <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-label={isExpanded ? 'Exit fullscreen 3D view' : 'Expand 3D viewport'}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111315] bg-white/95 border border-[#D5DCE4] rounded-md hover:bg-[#F4F6F9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#877355]"
        >
          {isExpanded ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Exit Fullscreen</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </>
          )}
        </button>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div
        className={`absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 max-w-[94%] transition-transform duration-200 ${
          dockCollapsed ? 'translate-y-[calc(100%-30px)]' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          className="px-3 py-1 text-[11px] font-medium text-[#111315] bg-white/95 border border-[#D5DCE4] rounded-md hover:bg-[#F4F6F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {dockCollapsed ? 'Show Controls' : 'Hide Controls'}
        </button>

        <div
          role="toolbar"
          aria-label="3D vehicle driving and studio controls"
          className="flex flex-wrap items-center justify-center gap-2 px-3 py-2 bg-white/95 border border-[#D5DCE4] rounded-lg shadow-sm"
        >
          <button
            type="button"
            onClick={() => {
              const next = !driveActive;
              if (next && environment !== 'snow') {
                onEnvironmentChange('snow');
              }
              onDriveActiveChange(next);
            }}
            aria-pressed={driveActive}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#877355] ${
              driveActive
                ? 'bg-[#3B422E] text-white border-[#2E3424]'
                : 'bg-[#877355] text-white border-[#705E44] hover:bg-[#705E44]'
            }`}
          >
            {driveActive ? 'Driving (Exit)' : 'Drive'}
          </button>

          <div className="flex items-baseline gap-1 px-2 min-w-[74px] justify-center" aria-live="polite">
            <span className="font-mono text-base font-semibold text-[#111315] tabular-nums">
              {mph}
            </span>
            <span className="font-mono text-[11px] font-medium text-[#4F5652]">mph</span>
          </div>

          <span className="hidden sm:block w-px h-5 bg-[#D5DCE4]" aria-hidden="true" />

          <span className="hidden md:inline text-xs text-[#4F5652] whitespace-nowrap px-1">
            {driveActive ? 'WASD / Arrows to drive' : 'Drag to spin · Scroll to zoom'}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAutoTurn((prev) => !prev)}
              aria-pressed={autoTurn}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoTurn
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-[#F4F6F9] text-[#111315] border-[#D5DCE4] hover:bg-[#E6ECF2]'
              }`}
            >
              Auto Turn
            </button>

            <button
              type="button"
              onClick={() => onEnvironmentChange('snow')}
              aria-pressed={environment === 'snow'}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                environment === 'snow'
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-[#F4F6F9] text-[#111315] border-[#D5DCE4] hover:bg-[#E6ECF2]'
              }`}
            >
              Snow Hills
            </button>

            <button
              type="button"
              onClick={() => {
                onDriveActiveChange(false);
                onEnvironmentChange('studio');
              }}
              aria-pressed={environment === 'studio'}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                environment === 'studio'
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-[#F4F6F9] text-[#111315] border-[#D5DCE4] hover:bg-[#E6ECF2]'
              }`}
            >
              White Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
