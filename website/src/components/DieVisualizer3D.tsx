import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  RotateCcw,
  Layers,
  Eye,
  EyeOff,
  Crosshair,
  Cpu,
  Info,
} from 'lucide-react';
import { DIE_SCENARIOS, type DieScenarioId } from '../data/sattvaData';
import {
  getDesignSpecForScenario,
  loadNangateRealDef,
  NANGATE_DEF_STATS,
  SRAM_X4X4X1_PINS,
  type NangateDefBundle,
} from '../data/designGeometry';
import { StatusBadge } from './StatusBadge';
import { BorderBeam } from './magicui/BorderBeam';
import type { ThemeMode } from './Layout';

interface LayerState {
  ports: boolean;
  cells: boolean;
  fillers: boolean;
  macro: boolean;
  metalLow: boolean; // metal1 - metal3
  metalMid: boolean; // metal4 - metal6
  metalHigh: boolean; // metal7 - metal10
  pdn: boolean;
  pins: boolean;
}

type CameraPreset = 'iso' | 'top' | 'pin';
type InspectorTab = 'inventory' | 'ports' | 'metals';

export function DieVisualizer3D({
  scenarioId,
  onSelectScenario,
  theme,
  compact = false,
}: {
  scenarioId: DieScenarioId;
  onSelectScenario?: (id: DieScenarioId) => void;
  theme: ThemeMode;
  compact?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [layers, setLayers] = useState<LayerState>({
    ports: true,
    cells: true,
    fillers: true,
    macro: true,
    metalLow: true,
    metalMid: true,
    metalHigh: true,
    pdn: true,
    pins: true,
  });
  const [zScaleFactor, setZScaleFactor] = useState<1 | 3>(1);
  const [preset, setPreset] = useState<CameraPreset>('iso');
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('metals');
  const [hoveredPart, setHoveredPart] = useState<string>(
    'Hover any instance, I/O pin, macro, or routed metal segment'
  );
  const [webglError, setWebglError] = useState<string | null>(null);
  const [realDef, setRealDef] = useState<NangateDefBundle | null>(null);

  useEffect(() => {
    let active = true;
    loadNangateRealDef()
      .then((bundle) => {
        if (active) setRealDef(bundle);
      })
      .catch(() => {
        // leave null on load failure
      });
    return () => {
      active = false;
    };
  }, []);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const scenarioRef = useRef<DieScenarioId>(scenarioId);
  const layersRef = useRef<LayerState>(layers);

  scenarioRef.current = scenarioId;
  layersRef.current = layers;

  const activeScenario =
    DIE_SCENARIOS.find((s) => s.id === scenarioId) ?? DIE_SCENARIOS[0];
  const designSpec = getDesignSpecForScenario(scenarioId);

  const sceneRef = useRef<{
    scene: THREE.Scene;
    rootGroup: THREE.Group;
    layerGroups: Record<keyof LayerState | 'substrate', THREE.Group>;
  } | null>(null);

  const applyPreset = (targetPreset: CameraPreset) => {
    setPreset(targetPreset);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    if (targetPreset === 'iso') {
      cam.position.set(10.6, 8.8, 11.2);
      ctrl.target.set(0, 0.2, 0);
    } else if (targetPreset === 'top') {
      cam.position.set(0.01, 15.0, 0.01);
      ctrl.target.set(0, 0, 0);
    } else {
      const isAsap7 =
        scenarioRef.current === 'drt_0305' ||
        scenarioRef.current === 'drt_0073';
      if (isAsap7) {
        cam.position.set(-1.1, 2.8, 3.6);
        ctrl.target.set(-3.4, 0.4, 0.2);
      } else {
        // Zoom directly onto West I/O edge (x=0.07) -> u_macro/clk (4.125, 9.87)
        cam.position.set(-1.5, 2.5, 6.2);
        ctrl.target.set(-3.6, 0.25, 3.8);
      }
    }
    ctrl.update();
  };

  // Initialize Three.js WebGL context once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL context unavailable in this browser.');
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 100);
    camera.position.set(10.6, 8.8, 11.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.6;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 0.2, 0);
    controls.update();
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f96, 1.1));
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.15);
    keyLight.position.set(10, 18, 9);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xd8e2ec, 0.45);
    fillLight.position.set(-10, 8, -8);
    scene.add(fillLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const layerGroups: Record<keyof LayerState | 'substrate', THREE.Group> = {
      substrate: new THREE.Group(),
      ports: new THREE.Group(),
      cells: new THREE.Group(),
      fillers: new THREE.Group(),
      macro: new THREE.Group(),
      metalLow: new THREE.Group(),
      metalMid: new THREE.Group(),
      metalHigh: new THREE.Group(),
      pdn: new THREE.Group(),
      pins: new THREE.Group(),
    };
    Object.values(layerGroups).forEach((g) => rootGroup.add(g));

    sceneRef.current = {
      scene,
      rootGroup,
      layerGroups,
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rootGroup.children, true);
      for (const hit of hits) {
        if (!hit.object.visible) continue;
        const labels = hit.object.userData?.instanceLabels as string[] | undefined;
        if (labels && typeof hit.instanceId === 'number' && labels[hit.instanceId]) {
          setHoveredPart(labels[hit.instanceId]);
          return;
        }
        if (hit.object.userData?.label) {
          setHoveredPart(String(hit.object.userData.label));
          return;
        }
      }
    };
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // Build true physical geometry whenever scenario, theme, or Z-scale changes
  useEffect(() => {
    const refs = sceneRef.current;
    if (!refs) return;

    const { layerGroups } = refs;

    // Clean disposal
    Object.values(layerGroups).forEach((grp) => {
      while (grp.children.length > 0) {
        const obj = grp.children[0];
        grp.remove(obj);
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.InstancedMesh ||
          obj instanceof THREE.LineSegments
        ) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      }
    });

    const isLight = theme === 'light';
    const isMissingLef = scenarioId === 'missing_lef';
    const isDrt0305 = scenarioId === 'drt_0305';
    const isDrt0073 = scenarioId === 'drt_0073';
    const isAsap7 = isDrt0305 || isDrt0073;

    const spec = getDesignSpecForScenario(scenarioId);
    // 10 world units = full die width -> 1 micron = (10 / dieW) world units
    const scale = 10 / spec.dieUm.w;
    // Vertical Z scale: 1x true micron ratio or 3x expanded stack inspection
    const zScale = scale * zScaleFactor;
    const toWorldX = (umX: number) => umX * scale - 5;
    const toWorldZ = (umY: number) => 5 - umY * scale;

    // Printer's Proof (Light) vs Lab Obsidian (Dark) 3D Palette
    const subCol = isLight ? 0xdde3df : 0x101715;
    const coreCol = isLight ? 0xf9fbf9 : 0x151f1c;
    const gridCol = isLight ? 0x8ea198 : 0x354740;
    const macroCol = isLight ? 0x1c2824 : 0x1d342d;
    const macroCapCol = isLight ? 0x30443d : 0x2a4a40;
    const haloCol = isLight ? 0x0f6e4b : 0x2dd49f;
    const bufCol = isLight ? 0x0f6e4b : 0x2dd49f;
    const tapCol = isLight ? 0x0e744c : 0x34d399;
    const fillerCol = isLight ? 0xcad3ce : 0x25342f;
    const failCol = isLight ? 0xbe2626 : 0xf47171;
    const warnCol = isLight ? 0xd97706 : 0xf5b935;
    const passCol = isLight ? 0x0e744c : 0x2dd49f;

    const layerColors: Record<string, number> = {
      metal1: isLight ? 0x475569 : 0x64748b,
      metal2: isLight ? 0x1d4ed8 : 0x38bdf8,
      metal3: isLight ? 0x057855 : 0x31d297,
      metal4: isLight ? 0x4f46e5 : 0x818cf8,
      metal5: isLight ? 0x0284c7 : 0x22d3ee,
      metal6: isLight ? 0x0f766e : 0x2dd4bf,
      metal7: isLight ? 0x0369a1 : 0x60a5fa,
      metal8: isLight ? 0x6d28d9 : 0xa78bfa,
      metal9: isLight ? 0xb45309 : 0xfbbf24,
      metal10: isLight ? 0xb91c1c : 0xf87171,
      M1: isLight ? 0x475569 : 0x64748b,
      M2: isLight ? 0x1d4ed8 : 0x38bdf8,
      M3: isLight ? 0x057855 : 0x31d297,
      M4: isLight ? 0x4f46e5 : 0x818cf8,
      M5: isLight ? 0x0f766e : 0x2dd4bf,
      M6: isLight ? 0x115e59 : 0x14b8a6,
    };

    const makeMat = (color: number, opacity = 1) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.48,
        metalness: 0.25,
        transparent: opacity < 1,
        opacity,
      });

    // Helper: create an InstancedMesh of unit boxes with per-instance labels
    const buildInstancedBoxes = (
      parent: THREE.Group,
      items: {
        x: number;
        y: number;
        z: number;
        sx: number;
        sy: number;
        sz: number;
        label: string;
      }[],
      mat: THREE.Material
    ) => {
      if (items.length === 0) return;
      const geo = new THREE.BoxGeometry(1, 1, 1);
      const im = new THREE.InstancedMesh(geo, mat, items.length);
      const dummy = new THREE.Object3D();
      const labels: string[] = [];
      items.forEach((it, idx) => {
        dummy.position.set(it.x, it.y, it.z);
        dummy.scale.set(it.sx, it.sy, it.sz);
        dummy.updateMatrix();
        im.setMatrixAt(idx, dummy.matrix);
        labels.push(it.label);
      });
      im.instanceMatrix.needsUpdate = true;
      im.userData.instanceLabels = labels;
      parent.add(im);
    };

    // 1. Die Substrate + Core Boundary + CAD Grid
    const dieMesh = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.16, 10),
      new THREE.MeshStandardMaterial({ color: subCol, roughness: 0.85 })
    );
    dieMesh.position.y = -0.08;
    dieMesh.userData.label = `Die: ${spec.dieUm.w} × ${spec.dieUm.h} µm (${spec.topModule})`;
    layerGroups.substrate.add(dieMesh);

    const coreW = (spec.coreUm.x2 - spec.coreUm.x1) * scale;
    const coreH = (spec.coreUm.y2 - spec.coreUm.y1) * scale;
    const coreMesh = new THREE.Mesh(
      new THREE.BoxGeometry(coreW, 0.015, coreH),
      new THREE.MeshStandardMaterial({ color: coreCol, roughness: 0.9 })
    );
    coreMesh.position.set(
      toWorldX((spec.coreUm.x1 + spec.coreUm.x2) / 2),
      0.0075,
      toWorldZ((spec.coreUm.y1 + spec.coreUm.y2) / 2)
    );
    coreMesh.userData.label = `Core: (${spec.coreUm.x1}, ${spec.coreUm.y1}) → (${spec.coreUm.x2}, ${spec.coreUm.y2}) µm`;
    layerGroups.substrate.add(coreMesh);

    const grid = new THREE.GridHelper(10, 10, gridCol, gridCol);
    (grid.material as THREE.LineBasicMaterial).transparent = true;
    (grid.material as THREE.LineBasicMaterial).opacity = 0.28;
    grid.position.y = 0.017;
    layerGroups.substrate.add(grid);

    const dieOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(10, 0.16, 10)),
      new THREE.LineBasicMaterial({ color: gridCol })
    );
    dieOutline.position.y = -0.08;
    layerGroups.substrate.add(dieOutline);

    // 2. Macro Placement & Halo
    const mr = spec.macroRectUm;
    const mw = mr.w * scale;
    const md = mr.h * scale;
    const macroHeightUm = isAsap7 ? 0.55 : 2.28; // matches macro OBS metal1..metal6 height
    const mh = macroHeightUm * zScale;
    const mx = toWorldX(mr.x + mr.w / 2);
    const mz = toWorldZ(mr.y + mr.h / 2);

    if (isMissingLef) {
      const phantomWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(mw, Math.max(mh, 0.22), md)),
        new THREE.LineBasicMaterial({ color: failCol })
      );
      phantomWire.position.set(mx, Math.max(mh, 0.22) / 2 + 0.015, mz);
      phantomWire.userData.label =
        'MISSING MACRO LEF: missing_fakeram45_64x32.lef (synth aborted rc=2)';
      layerGroups.macro.add(phantomWire);

      const phantomFill = new THREE.Mesh(
        new THREE.PlaneGeometry(mw, md),
        new THREE.MeshBasicMaterial({
          color: failCol,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
        })
      );
      phantomFill.rotation.x = -Math.PI / 2;
      phantomFill.position.set(mx, 0.025, mz);
      layerGroups.macro.add(phantomFill);
    } else {
      const macroBody = new THREE.Mesh(
        new THREE.BoxGeometry(mw, mh, md),
        makeMat(macroCol)
      );
      macroBody.position.set(mx, mh / 2 + 0.015, mz);
      macroBody.userData.label = `${spec.macroInstance} (${spec.macroModule}) · ${mr.w} × ${mr.h} µm @ (${mr.x}, ${mr.y}) µm`;
      layerGroups.macro.add(macroBody);

      const bankCount = isAsap7 ? 2 : 4;
      const bankSpan = (md - 0.15) / bankCount;
      for (let b = 0; b < bankCount; b++) {
        const bank = new THREE.Mesh(
          new THREE.BoxGeometry(mw * 0.8, Math.max(0.012, mh * 0.08), bankSpan * 0.84),
          makeMat(macroCapCol)
        );
        const bz = mz - md / 2 + 0.08 + bankSpan * (b + 0.5);
        bank.position.set(mx, mh + 0.02, bz);
        bank.userData.label = `${spec.macroInstance} Bank ${b}`;
        layerGroups.macro.add(bank);
      }

      const haloW = (mr.w + mr.halo * 2) * scale;
      const haloD = (mr.h + mr.halo * 2) * scale;
      const haloWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(haloW, 0.012, haloD)),
        new THREE.LineBasicMaterial({ color: haloCol })
      );
      haloWire.position.set(mx, 0.022, mz);
      layerGroups.macro.add(haloWire);
    }

    if (!isAsap7 && realDef) {
      // === EXACT ZERO-ASSUMPTION NANGATE_MACRO_CONTROL (FROM 6_final.def + TECH LEF) ===
      const def = realDef;

      // Exact 105 DEF I/O Signal Pins on metal5 (height 1.71 um, thickness 0.28 um)
      const m5Tech = def.metalLayers.metal5;
      const pinZCenter = (m5Tech.height ?? 1.71) * zScale + 0.015;
      const pinThick = (m5Tech.thickness ?? 0.28) * zScale;

      buildInstancedBoxes(
        layerGroups.ports,
        def.pins.map((p) => ({
          x: toWorldX(p.x),
          y: pinZCenter,
          z: toWorldZ(p.y),
          sx: Math.max(p.w * scale, 0.06),
          sy: Math.max(pinThick, 0.02),
          sz: Math.max(p.h * scale, 0.06),
          label: `I/O Port ${p.name} (${p.dir} · ${p.layer} @ ${p.x.toFixed(2)}, ${p.y.toFixed(2)} µm, ${p.w}×${p.h} µm)`,
        })),
        makeMat(haloCol)
      );

      if (!isMissingLef) {
        // Exact 104 BUF_X1, 136 TAPCELL_X1, 1,032 FILLCELL_* at exact DEF (x, y) and LEF (w, h)
        const stdCellHeightUm = 0.50; // FEOL active+poly+M1 stack
        const stdCellH = stdCellHeightUm * zScale;

        const bufBoxes: { x: number; y: number; z: number; sx: number; sy: number; sz: number; label: string }[] = [];
        const tapBoxes: { x: number; y: number; z: number; sx: number; sy: number; sz: number; label: string }[] = [];
        const fillBoxes: { x: number; y: number; z: number; sx: number; sy: number; sz: number; label: string }[] = [];

        def.components.forEach((c) => {
          if (c.master === 'fakeram45_64x32') return;
          const cx = toWorldX(c.x + c.w / 2);
          const cz = toWorldZ(c.y + c.h / 2);
          const item = {
            x: cx,
            y: stdCellH / 2 + 0.015,
            z: cz,
            sx: c.w * scale,
            sy: stdCellH,
            sz: c.h * scale,
            label: `${c.inst} (${c.master} · ${c.w}×${c.h} µm @ ${c.x.toFixed(2)}, ${c.y.toFixed(2)} µm ${c.orient})`,
          };
          if (c.master === 'BUF_X1') bufBoxes.push(item);
          else if (c.master === 'TAPCELL_X1') tapBoxes.push(item);
          else fillBoxes.push(item);
        });

        buildInstancedBoxes(layerGroups.cells, bufBoxes, makeMat(bufCol));
        buildInstancedBoxes(layerGroups.cells, tapBoxes, makeMat(tapCol, 0.85));
        buildInstancedBoxes(layerGroups.fillers, fillBoxes, makeMat(fillerCol, 0.52));

        // Exact 105 u_macro pins from fakeram45_64x32.lef transformed via DEF FS (4.09, 4.865)
        const m3Tech = def.metalLayers.metal3;
        const mPinY = (m3Tech.height ?? 0.88) * zScale + 0.015;
        const mPinT = (m3Tech.thickness ?? 0.14) * zScale;
        buildInstancedBoxes(
          layerGroups.pins,
          def.fakeramPins.map((fp) => {
            const lx = (fp.x1 + fp.x2) / 2;
            const ly = (fp.y1 + fp.y2) / 2;
            const absX = mr.x + lx;
            const absY = mr.y + (mr.h - ly); // FS orientation flips Y inside macro bbox
            const pw = Math.abs(fp.x2 - fp.x1);
            const ph = Math.abs(fp.y2 - fp.y1);
            return {
              x: toWorldX(absX),
              y: mPinY,
              z: toWorldZ(absY),
              sx: Math.max(pw * scale, 0.03),
              sy: Math.max(mPinT, 0.018),
              sz: Math.max(ph * scale, 0.03),
              label: `Macro Pin u_macro/${fp.name} (${fp.dir} · ${fp.layer} @ ${absX.toFixed(3)}, ${absY.toFixed(3)} µm)`,
            };
          }),
          makeMat(passCol)
        );

        // Helper to bucket DEF wire segments by metal layer with exact width, thickness, height
        const buildLayerSegments = (
          segments: typeof def.signalSegments,
          targetParentForLayer: (layer: string) => THREE.Group,
          isPdn: boolean
        ) => {
          const byLayer = new Map<string, typeof segments>();
          segments.forEach((s) => {
            if (!byLayer.has(s.layer)) byLayer.set(s.layer, []);
            byLayer.get(s.layer)!.push(s);
          });

          byLayer.forEach((segs, layerName) => {
            const tech = def.metalLayers[layerName];
            const hUm = tech?.height ?? 1.0;
            const tUm = tech?.thickness ?? 0.14;
            const yPos = hUm * zScale + 0.015;
            const sy = Math.max(tUm * zScale, 0.008);

            const boxes = segs.map((s) => {
              const x1 = toWorldX(s.x1);
              const z1 = toWorldZ(s.y1);
              const x2 = toWorldX(s.x2);
              const z2 = toWorldZ(s.y2);
              const segW = Math.max(s.w * scale, 0.008);
              const dx = Math.abs(x2 - x1);
              const dz = Math.abs(z2 - z1);
              const sx = dx >= dz ? dx + segW : segW;
              const sz = dz > dx ? dz + segW : segW;
              return {
                x: (x1 + x2) / 2,
                y: yPos,
                z: (z1 + z2) / 2,
                sx,
                sy,
                sz,
                label: `${isPdn ? 'PDN ' : ''}${s.net} · ${layerName} (w=${s.w} µm, t=${tUm} µm, z=${hUm} µm)`,
              };
            });

            const col = layerColors[layerName] ?? 0x64748b;
            buildInstancedBoxes(
              targetParentForLayer(layerName),
              boxes,
              makeMat(col, isPdn ? 0.82 : 0.95)
            );
          });
        };

        // Exact 96 SPECIALNETS PDN segments (metal1, metal4, metal5, metal6, metal7)
        buildLayerSegments(def.specialSegments, () => layerGroups.pdn, true);

        // Exact 1,658 NETS signal segments grouped cleanly into M1-M3 / M4-M6 / M7-M10
        buildLayerSegments(
          def.signalSegments,
          (layerName) => {
            const num = Number(layerName.replace('metal', ''));
            if (num <= 3) return layerGroups.metalLow;
            if (num <= 6) return layerGroups.metalMid;
            return layerGroups.metalHigh;
          },
          false
        );
      }
    } else if (isAsap7) {
      // === DESIGN B: sattva_sram (ASAP7 exact LEF/TCL macro & 22 pins + M1..M6 pitches/widths) ===
      const asap = realDef?.asapMetals ?? {
        M3: { width: 0.018 },
        M4: { width: 0.024 },
      };
      const portDefs = [
        { name: 'clk', wx: -4.92, wz: -0.52, col: passCol, label: 'Port clk (INPUT · M4)' },
        { name: 'rst_n', wx: -1.5, wz: 4.92, col: haloCol, label: 'Port rst_n (INPUT · M3)' },
        { name: 'done', wx: 4.92, wz: -1.6, col: layerColors.M4, label: 'Port done (OUTPUT · M3)' },
        { name: 'error', wx: 4.92, wz: 1.2, col: layerColors.M4, label: 'Port error (OUTPUT · M3)' },
      ];
      portDefs.forEach((p) => {
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.08, 0.18),
          makeMat(p.col)
        );
        pad.position.set(p.wx, 0.06, p.wz);
        pad.userData.label = p.label;
        layerGroups.ports.add(pad);
      });

      // Exact 56 standard cells from synth_stat.txt (representative core placement, no 6_final.def for ASAP7)
      const cellItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; label: string }[] = [];
      const cols = 7;
      for (let i = 0; i < 56; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const cxUm = 10.6 + c * 2.45;
        const cyUm = 4.2 + r * 2.85;
        const kind =
          i < 10
            ? 'DFFHQNx1_ASAP7_75t_R'
            : i < 15
              ? 'XOR2x2_ASAP7_75t_R'
              : i < 19
                ? 'NAND3xp33_ASAP7_75t_R'
                : i === 19
                  ? 'NAND4xp25_ASAP7_75t_R'
                  : 'NAND2xp33_ASAP7_75t_R';
        cellItems.push({
          x: toWorldX(cxUm),
          y: 0.05 * zScaleFactor + 0.015,
          z: toWorldZ(cyUm),
          sx: (i < 10 ? 0.54 : 0.32) * scale,
          sy: 0.1 * zScaleFactor,
          sz: 0.27 * scale,
          label: `StdCell [${i + 1}/56]: ${kind} (synth_stat.txt)`,
        });
      }
      buildInstancedBoxes(layerGroups.cells, cellItems, makeMat(bufCol));

      // Exact 22 LEF Pins from sram_x4x4x1.lef
      const m3W = asap.M3?.width ?? 0.018;
      const m4W = asap.M4?.width ?? 0.024;
      SRAM_X4X4X1_PINS.forEach((pin) => {
        const absXUm = mr.x + pin.localXUm;
        const absYUm = mr.y + pin.localYUm;
        const px = toWorldX(absXUm);
        const pz = toWorldZ(absYUm);
        const py = (pin.layer === 'M3' ? 0.45 : 0.65) * zScaleFactor;
        let col = pin.layer === 'M3' ? layerColors.M3 : layerColors.M4;
        if (isDrt0073 && pin.name === 'clk') col = failCol;
        else if (isDrt0073 && (pin.name.startsWith('D[') || pin.name.startsWith('Q[')))
          col = warnCol;
        else if (
          isDrt0305 &&
          (pin.name.startsWith('sdel') || pin.name === 'A[2]' || pin.name === 'A[3]')
        )
          col = failCol;

        const wWorld = Math.max((pin.layer === 'M3' ? m3W : m4W) * scale, 0.05);
        const pinMesh = new THREE.Mesh(
          new THREE.BoxGeometry(wWorld, 0.06, wWorld),
          makeMat(col)
        );
        pinMesh.position.set(px, py, pz);
        pinMesh.userData.label = `u_sram/${pin.name} (${pin.direction} · ${pin.layer} @ ${absXUm.toFixed(3)}, ${absYUm.toFixed(3)} µm)${pin.note ? ` — ${pin.note}` : ''}`;
        layerGroups.pins.add(pinMesh);
      });

      // Exact PDN Stripes from pdn_sattva.tcl (M5 w=0.12um pitch 5.4, M6 w=0.288um pitch 5.4)
      const pdnM5Items = [1.38, 5.7, 11.1, 16.5, 21.9, 27.3].map((xUm) => ({
        x: toWorldX(xUm),
        y: 0.85 * zScaleFactor,
        z: 0,
        sx: Math.max(0.12 * scale, 0.04),
        sy: 0.03 * zScaleFactor,
        sz: 9.2,
        label: `PDN M5 Strap @ x=${xUm.toFixed(2)} µm (w=0.12 µm, pitch 5.4 µm)`,
      }));
      const pdnM6Items = [0.513, 5.913, 11.313, 16.713, 22.113, 27.513].map((yUm) => ({
        x: 0,
        y: 1.02 * zScaleFactor,
        z: toWorldZ(yUm),
        sx: 9.2,
        sy: 0.03 * zScaleFactor,
        sz: Math.max(0.288 * scale, 0.06),
        label: `PDN M6 Stripe @ y=${yUm.toFixed(3)} µm (w=0.288 µm, pitch 5.4 µm)`,
      }));
      buildInstancedBoxes(layerGroups.pdn, [...pdnM5Items, ...pdnM6Items], makeMat(layerColors.M5, 0.78));
    }
  }, [scenarioId, theme, zScaleFactor, realDef]);

  useEffect(() => {
    const refs = sceneRef.current;
    if (!refs) return;
    (Object.keys(layers) as (keyof LayerState)[]).forEach((k) => {
      refs.layerGroups[k].visible = layers[k];
    });
  }, [layers]);

  const toggleLayer = (key: keyof LayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="cad-frame overflow-hidden">
      <BorderBeam durationSec={8} borderWidth={1.5} />
      {/* Top Bar */}
      <div
        className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-3"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-elevated)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="font-mono text-[11px] px-1.5 py-0.5 rounded-[5px] border"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-copper)',
            }}
          >
            3D Layout
          </span>
          <span className="text-xs font-medium">{activeScenario.label}</span>
          <StatusBadge status={activeScenario.status} compact />
        </div>

        {/* Camera & Physical Z-Scale Controls */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setZScaleFactor((p) => (p === 1 ? 3 : 1))}
            className="px-2 py-1 text-[11px] font-mono rounded-[6px] border cursor-pointer transition-colors"
            style={{
              borderColor:
                zScaleFactor === 3
                  ? 'var(--accent-copper)'
                  : 'var(--border-hairline)',
              backgroundColor:
                zScaleFactor === 3
                  ? 'var(--accent-copper-soft)'
                  : 'var(--bg-surface)',
              color:
                zScaleFactor === 3
                  ? 'var(--accent-copper)'
                  : 'var(--ink-secondary)',
            }}
            title="Toggle 1:1 Tech-LEF Z scale vs 3x expanded vertical stack"
          >
            {zScaleFactor === 1 ? '1:1 Physical Z' : '3× Z-Stack'}
          </button>

          {(
            [
              { id: 'iso', label: 'ISO' },
              { id: 'top', label: 'TOP' },
              { id: 'pin', label: 'ZOOM I/O' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => applyPreset(item.id)}
              className="px-2 py-1 text-[11px] font-mono rounded-[6px] border cursor-pointer transition-colors"
              style={{
                borderColor:
                  preset === item.id
                    ? 'var(--ink-primary)'
                    : 'var(--border-hairline)',
                backgroundColor:
                  preset === item.id
                    ? 'var(--ink-primary)'
                    : 'var(--bg-surface)',
                color:
                  preset === item.id
                    ? 'var(--bg-canvas)'
                    : 'var(--ink-secondary)',
              }}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => applyPreset('iso')}
            className="p-1.5 rounded-[6px] border cursor-pointer transition-colors hover:bg-[var(--bg-inset)]"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
            }}
            title="Reset camera"
            aria-label="Reset camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Exact Parsed Counts Bar */}
      <div
        className="px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex items-center gap-2">
          <Cpu className="w-3.5 h-3.5" style={{ color: 'var(--accent-copper)' }} />
          <span className="font-semibold">{designSpec.topModule}</span>
          <span style={{ color: 'var(--ink-muted)' }}>· {designSpec.platform}</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <span>
            <strong style={{ color: 'var(--accent-copper)' }}>
              {designSpec.counts.ports}
            </strong>{' '}
            Pins
          </span>
          <span>
            <strong style={{ color: 'var(--accent-copper)' }}>
              {designSpec.counts.totalInstances.toLocaleString()}
            </strong>{' '}
            Instances
          </span>
          <span>
            <strong style={{ color: 'var(--accent-copper)' }}>
              {designSpec.counts.wiresOrNets}
            </strong>{' '}
            Nets
          </span>
          {designSpec.designId === 'nangate_macro_control' && (
            <span>
              <strong style={{ color: 'var(--accent-copper)' }}>
                {NANGATE_DEF_STATS.signalSegmentCount.toLocaleString()}
              </strong>{' '}
              Wire segs
            </span>
          )}
        </div>
      </div>

      {/* Scenario Switcher */}
      {onSelectScenario && (
        <div
          className="px-4 py-2 border-b flex flex-wrap gap-1.5"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-inset)',
          }}
        >
          {DIE_SCENARIOS.map((sc) => {
            const active = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className="px-2.5 py-1 text-[11px] font-mono rounded-[6px] border cursor-pointer transition-colors"
                style={{
                  borderColor: active
                    ? 'var(--accent-copper)'
                    : 'var(--border-hairline)',
                  backgroundColor: active
                    ? 'var(--bg-elevated)'
                    : 'transparent',
                  color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                }}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Three.js Canvas */}
      <div className="relative">
        <div
          ref={containerRef}
          className={`w-full ${
            compact ? 'h-[360px] sm:h-[420px]' : 'h-[440px] sm:h-[500px]'
          }`}
          style={{
            background:
              theme === 'light'
                ? 'radial-gradient(circle at 50% 42%, #ffffff 0%, #eaeeea 100%)'
                : 'radial-gradient(circle at 50% 42%, #151f1c 0%, #090e0d 100%)',
          }}
        />

        {webglError && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs font-mono">
            {webglError}
          </div>
        )}

        {/* Hover Coordinate Readout */}
        <div
          className="pointer-events-none absolute top-3 left-3 max-w-[90%] px-2.5 py-1.5 rounded-[6px] border text-[11px] font-mono"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor:
              theme === 'light'
                ? 'rgba(255, 255, 255, 0.92)'
                : 'rgba(12, 19, 34, 0.92)',
            color: 'var(--ink-secondary)',
          }}
        >
          <div className="flex items-center gap-1.5">
            <Crosshair
              className="w-3 h-3 shrink-0"
              style={{ color: 'var(--accent-copper)' }}
            />
            <span className="truncate">{hoveredPart}</span>
          </div>
        </div>

        {/* Stack Layer Toggles */}
        <div
          className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] overflow-x-auto flex items-center gap-1 p-1 rounded-[8px] border cad-scroll"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor:
              theme === 'light'
                ? 'rgba(255, 255, 255, 0.94)'
                : 'rgba(12, 19, 34, 0.94)',
          }}
        >
          <span
            className="px-1.5 font-mono text-[10px] flex items-center gap-1 shrink-0"
            style={{ color: 'var(--ink-muted)' }}
          >
            <Layers className="w-3 h-3" />
            Stack
          </span>
          {(
            [
              { key: 'ports', label: 'Ports' },
              { key: 'macro', label: 'Macro' },
              { key: 'cells', label: 'Cells' },
              { key: 'fillers', label: 'Fillers' },
              { key: 'metalLow', label: 'M1–M3' },
              { key: 'metalMid', label: 'M4–M6' },
              { key: 'metalHigh', label: 'M7–M10' },
              { key: 'pdn', label: 'PDN' },
              { key: 'pins', label: 'Pins' },
            ] as const
          ).map((l) => {
            const on = layers[l.key];
            return (
              <button
                key={l.key}
                type="button"
                onClick={() => toggleLayer(l.key)}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono rounded-[5px] border cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                style={{
                  borderColor: on
                    ? 'var(--border-strong)'
                    : 'var(--border-hairline)',
                  backgroundColor: on ? 'var(--bg-elevated)' : 'transparent',
                  color: on ? 'var(--ink-primary)' : 'var(--ink-muted)',
                }}
              >
                {on ? (
                  <Eye className="w-2.5 h-2.5" />
                ) : (
                  <EyeOff className="w-2.5 h-2.5" />
                )}
                {l.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Telemetry + Collapsible Exact Tech-LEF & DEF Inspector */}
      <div
        className="border-t p-4 space-y-3"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
          {activeScenario.telemetry.map((t) => (
            <div
              key={t.label}
              className="p-2.5 rounded-[8px] border min-w-0"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-elevated)',
              }}
            >
              <div
                className="font-mono text-[10px]"
                style={{ color: 'var(--ink-muted)' }}
              >
                {t.label}
              </div>
              <div className="font-mono text-[11px] font-medium mt-0.5 leading-snug [overflow-wrap:anywhere]">
                {t.value}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span
            className="font-mono text-[10px]"
            style={{ color: 'var(--ink-muted)' }}
          >
            {activeScenario.coordinates}
          </span>
          <button
            type="button"
            onClick={() => setInspectorOpen((prev) => !prev)}
            className="px-2.5 py-1 text-[11px] font-mono rounded-[6px] border cursor-pointer transition-colors hover:bg-[var(--bg-inset)]"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--ink-primary)',
            }}
          >
            {inspectorOpen
              ? 'Hide tech LEF & DEF tables −'
              : 'Inspect tech LEF & DEF tables +'}
          </button>
        </div>

        {inspectorOpen && (
          <div
            className="pt-3 border-t space-y-3"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'metals', label: `Metal Stack (${designSpec.metalStack.length} layers)` },
                  {
                    id: 'inventory',
                    label: `Instances (${designSpec.counts.totalInstances.toLocaleString()})`,
                  },
                  {
                    id: 'ports',
                    label: `Ports & Pins (${designSpec.counts.ports})`,
                  },
                ] as const
              ).map((tab) => {
                const active = inspectorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setInspectorTab(tab.id)}
                    className="px-2.5 py-1 text-[11px] font-mono rounded-[6px] border cursor-pointer transition-colors"
                    style={{
                      borderColor: active
                        ? 'var(--ink-primary)'
                        : 'var(--border-hairline)',
                      backgroundColor: active
                        ? 'var(--bg-elevated)'
                        : 'transparent',
                      color: active
                        ? 'var(--ink-primary)'
                        : 'var(--ink-secondary)',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {inspectorTab === 'metals' && (
              <div className="overflow-x-auto border rounded-[8px]" style={{ borderColor: 'var(--border-hairline)' }}>
                <table className="w-full text-left border-collapse text-[11px] font-mono">
                  <thead>
                    <tr
                      className="border-b"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        backgroundColor: 'var(--bg-inset)',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      <th className="py-2 px-3">Layer</th>
                      <th className="py-2 px-2">Dir</th>
                      <th className="py-2 px-2">Width</th>
                      <th className="py-2 px-2">Spacing</th>
                      <th className="py-2 px-2">Pitch</th>
                      <th className="py-2 px-2">Thick</th>
                      <th className="py-2 px-2">Height (Z)</th>
                      <th className="py-2 px-3">Usage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {designSpec.metalStack.map((m) => (
                      <tr
                        key={m.layer}
                        className="border-b last:border-b-0"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <td className="py-2 px-3 font-semibold flex items-center gap-2">
                          <span
                            className="inline-block w-2.5 h-2.5 rounded-[2px] shrink-0"
                            style={{
                              backgroundColor: `#${(theme === 'light'
                                ? m.colorHexLight
                                : m.colorHexDark
                              )
                                .toString(16)
                                .padStart(6, '0')}`,
                            }}
                          />
                          {m.layer}
                        </td>
                        <td className="py-2 px-2">{m.direction}</td>
                        <td className="py-2 px-2">{m.widthUm}</td>
                        <td className="py-2 px-2">{m.spacingUm}</td>
                        <td className="py-2 px-2">{m.pitchUm}</td>
                        <td className="py-2 px-2">{m.thicknessUm}</td>
                        <td className="py-2 px-2">{m.heightUm}</td>
                        <td
                          className="py-2 px-3 font-sans"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          {m.role}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {inspectorTab === 'inventory' && (
              <div className="space-y-2">
                {designSpec.cellInventory.map((cell) => (
                  <div
                    key={cell.cellType}
                    className="p-2.5 rounded-[8px] border flex flex-wrap items-center justify-between gap-2 text-xs"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      backgroundColor: 'var(--bg-elevated)',
                    }}
                  >
                    <div>
                      <div className="font-mono font-semibold text-[11px]">
                        {cell.cellType}
                      </div>
                      <div
                        className="text-[11px] mt-0.5"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {cell.role}
                      </div>
                    </div>
                    <span
                      className="font-mono text-xs font-semibold px-2 py-0.5 rounded-[6px] border"
                      style={{
                        borderColor: 'var(--border-strong)',
                        color: 'var(--accent-copper)',
                      }}
                    >
                      ×{cell.count}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {inspectorTab === 'ports' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {designSpec.portBuses.map((bus) => (
                  <div
                    key={bus.name}
                    className="p-2.5 rounded-[8px] border text-xs"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      backgroundColor: 'var(--bg-elevated)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[11px]">
                        {bus.name}
                      </span>
                      <span
                        className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] border"
                        style={{
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {bus.direction} · {bus.width}b · {bus.layer}
                      </span>
                    </div>
                    <div
                      className="text-[11px] mt-1"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {bus.netRange}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div
              className="pt-2 border-t flex items-start gap-2 text-[11px]"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-muted)',
              }}
            >
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{designSpec.provenanceNote}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
