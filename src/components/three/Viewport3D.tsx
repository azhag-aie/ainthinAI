'use client';

import {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { KNOWLEDGE_GRAPH, PLACE_MAP, POEM_MAP } from '../../data/corpus';
import {
  SIRUPOLUTHU_MATRIX,
  TOLKAPPIYAM_MATRIX,
} from '../../data/tolkappiyamMatrix';
import type {
  EraMode,
  GraphLens,
  SirupoluthuId,
  ThinaiId,
} from '../../data/types';
import { latLngToWorld, sampleTerrainElevation } from '../../engine/terrainMath';
import { scheduleIdle } from '../../engine/prefetch';
import { useI18n } from '../../i18n';
import { getCurrentTheme, subscribeTheme } from '../../theme';
import { buildKnowledgeGraphScene, type GraphSceneBundle } from './graphBuilder';
import { getSceneTheme } from './sceneTheme';
import {
  buildTamilakamTerrainScene,
  type TerrainSceneBundle,
} from './terrainBuilder';

export interface Viewport3DHandle {
  pan: (dx: number, dz: number) => void;
  zoom: (delta: number) => void;
  tilt: (deltaRad: number) => void;
  resetView: () => void;
  focusNode: (nodeId: string) => void;
}

export interface Viewport3DProps {
  mode: 'map' | 'graph';
  era: EraMode;
  lens: GraphLens;
  activeThinai: ThinaiId;
  timeOverride: SirupoluthuId | 'auto';
  selectedNodeId: string | null;
  highlightedPathIds: string[];
  /** Set after a view switch to frame this entity once the scene mounts. */
  pendingFocusId?: string | null;
  onFocusConsumed?: () => void;
  onSelectNode: (nodeId: string) => void;
}

interface ProjectedLabel {
  id: string;
  label: string;
  tamil: string;
  x: number;
  y: number;
  isSelected: boolean;
  isLandmarkShift?: boolean;
}

interface HoverTooltipState {
  id: string;
  label: string;
  tamil: string;
  subtitle: string;
  x: number;
  y: number;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) return true;
    const ext = probe.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
    const gpu = String(probe.getParameter(param) ?? '');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const _projVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _offsetVec = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _fwdVec = new THREE.Vector3();
const _skyColor = new THREE.Color();
const _keyColor = new THREE.Color();
const _hemiColor = new THREE.Color();
const _hemiGroundColor = new THREE.Color();
const _rimColor = new THREE.Color();
const _archivalWash = new THREE.Color();

/** Avoid a React re-render when camera motion projects to the same labels. */
function labelsEqual(a: ProjectedLabel[], b: ProjectedLabel[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (
      a[i].id !== b[i].id ||
      a[i].x !== b[i].x ||
      a[i].y !== b[i].y ||
      a[i].isSelected !== b[i].isSelected
    ) {
      return false;
    }
  }
  return true;
}

const Viewport3DImpl = forwardRef<Viewport3DHandle, Viewport3DProps>(
  function Viewport3D(
    {
      mode,
      era,
      lens,
      activeThinai,
      timeOverride,
      selectedNodeId,
      highlightedPathIds,
      pendingFocusId,
      onFocusConsumed,
      onSelectNode,
    },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const viewportWidthRef = useRef(1024);
    const { t } = useI18n();
    const [contextLost, setContextLost] = useState(false);
    const [webglUnavailable, setWebglUnavailable] = useState(false);
    const [ready, setReady] = useState(false);
    const [hovered, setHovered] = useState<HoverTooltipState | null>(null);
    const [labels, setLabels] = useState<ProjectedLabel[]>([]);

    const onSelectRef = useRef(onSelectNode);
    onSelectRef.current = onSelectNode;

    const propsRef = useRef({
      mode,
      era,
      lens,
      activeThinai,
      timeOverride,
      selectedNodeId,
      highlightedPathIds,
      theme: getCurrentTheme(),
    });
    propsRef.current = {
      mode,
      era,
      lens,
      activeThinai,
      timeOverride,
      selectedNodeId,
      highlightedPathIds,
      theme: propsRef.current.theme,
    };

    const engineRef = useRef<{
      camera: THREE.PerspectiveCamera;
      controls: OrbitControls;
      scene: THREE.Scene;
      renderer: THREE.WebGLRenderer;
      keyLight: THREE.DirectionalLight;
      hemiLight: THREE.HemisphereLight;
      fog: THREE.FogExp2;
      terrainBundle: TerrainSceneBundle | null;
      graphBundle: GraphSceneBundle | null;
      isSoftwareGl: boolean;
      flying: boolean;
      desiredPos: THREE.Vector3;
      desiredTarget: THREE.Vector3;
      requestRender: () => void;
      applyModeScene: (nextMode: 'map' | 'graph') => void;
      applyAtmosphere: () => void;
      focusEntity: (nodeId: string) => void;
      resetCameraForMode: (targetMode: 'map' | 'graph', instant?: boolean) => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      pan: (dx: number, dz: number) => {
        const eng = engineRef.current;
        if (!eng) return;
        eng.flying = false;
        eng.camera.getWorldDirection(_fwdVec);
        _fwdVec.y = 0;
        if (_fwdVec.lengthSq() < 0.001) _fwdVec.set(0, 0, -1);
        _fwdVec.normalize();
        _rightVec.crossVectors(_fwdVec, eng.camera.up).normalize();

        _offsetVec.set(0, 0, 0);
        _offsetVec.addScaledVector(_rightVec, dx * 3.2);
        _offsetVec.addScaledVector(_fwdVec, -dz * 3.2);
        eng.camera.position.add(_offsetVec);
        eng.controls.target.add(_offsetVec);
        eng.controls.update();
        eng.requestRender();
      },
      zoom: (delta: number) => {
        const eng = engineRef.current;
        if (!eng) return;
        eng.flying = false;
        _offsetVec.subVectors(eng.camera.position, eng.controls.target);
        const dist = _offsetVec.length();
        const nextDist = THREE.MathUtils.clamp(dist + delta * 4.5, 9, 68);
        _offsetVec.setLength(nextDist);
        eng.camera.position.copy(eng.controls.target).add(_offsetVec);
        eng.controls.update();
        eng.requestRender();
      },
      tilt: (deltaRad: number) => {
        const eng = engineRef.current;
        if (!eng) return;
        eng.flying = false;
        _offsetVec.subVectors(eng.camera.position, eng.controls.target);
        const spherical = new THREE.Spherical().setFromVector3(_offsetVec);
        spherical.phi = THREE.MathUtils.clamp(
          spherical.phi + deltaRad,
          0.28,
          Math.PI / 2 - 0.12,
        );
        _offsetVec.setFromSpherical(spherical);
        eng.camera.position.copy(eng.controls.target).add(_offsetVec);
        eng.controls.update();
        eng.requestRender();
      },
      resetView: () => {
        const eng = engineRef.current;
        if (!eng) return;
        eng.resetCameraForMode(propsRef.current.mode, prefersReducedMotion());
      },
      focusNode: (nodeId: string) => {
        engineRef.current?.focusEntity(nodeId);
      },
    }));

    // Mount single WebGL2 renderer once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        });
      } catch {
        setWebglUnavailable(true);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
      );
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      let cachedWidth = container.clientWidth || window.innerWidth;
      let cachedHeight = container.clientHeight || window.innerHeight;
      viewportWidthRef.current = window.innerWidth;
      renderer.setSize(cachedWidth, cachedHeight);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.setAttribute('aria-hidden', 'true');
      container.replaceChildren(renderer.domElement);

      const initialPalette = getSceneTheme(propsRef.current.theme);
      const scene = new THREE.Scene();
      const fog = new THREE.FogExp2(initialPalette.fogBase, 0.0082);
      scene.fog = fog;
      scene.background = new THREE.Color(initialPalette.fogBase);

      // Studio PBR reflection environment on every device
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        44,
        cachedWidth / cachedHeight,
        0.4,
        240,
      );
      camera.position.set(14, 28, 32);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minDistance = 8;
      controls.maxDistance = 72;
      controls.maxPolarAngle = Math.PI / 2 - 0.08;
      controls.target.set(1.5, 0.5, 2.0);
      controls.update();

      // Warm/Cool 3-point atmospheric lighting
      const hemiLight = new THREE.HemisphereLight(
        initialPalette.hemiSky,
        initialPalette.hemiGround,
        0.85,
      );
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(initialPalette.warmKey, 1.85);
      keyLight.position.set(18, 26, 12);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 90;
      const d = 26;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(initialPalette.coolRim, 0.48);
      rimLight.position.set(-20, 14, -18);
      scene.add(rimLight);

      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let disposed = false;
      let hasRendered = false;
      let lastLabelUpdate = 0;

      const desiredPos = new THREE.Vector3(14, 28, 32);
      const desiredTarget = new THREE.Vector3(1.5, 0.5, 2.0);

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const status = sync
            ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
            : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const projectDomLabels = () => {
        const now = performance.now();
        if (now - lastLabelUpdate < 90) return;
        lastLabelUpdate = now;

        const w = cachedWidth;
        const h = cachedHeight;
        const nextLabels: ProjectedLabel[] = [];
        const eng = engineRef.current;
        if (!eng) return;

        if (propsRef.current.mode === 'map' && eng.terrainBundle) {
          for (const m of eng.terrainBundle.markers) {
            _projVec.copy(m.worldPos);
            _projVec.y += 1.45;
            _projVec.project(camera);
            if (_projVec.z > 1 || _projVec.z < -1) continue;
            const sx = ((_projVec.x + 1) / 2) * w;
            const sy = ((-_projVec.y + 1) / 2) * h;
            if (sx < 40 || sx > w - 40 || sy < 68 || sy > h - 110) continue;
            const isSelected = propsRef.current.selectedNodeId === m.place.id;
            const isKeySite =
              m.place.id === 'place-korkai' ||
              m.place.id === 'place-poompuhar' ||
              m.place.id === 'place-madurai' ||
              m.place.id === 'place-muziris' ||
              m.place.id === 'place-agasthyamalai' ||
              m.place.id === 'place-parambu' ||
              m.place.id === 'place-uraiyur' ||
              isSelected;
            if (!isKeySite) continue;
            nextLabels.push({
              id: m.place.id,
              label: m.place.label.split(' (')[0],
              tamil: m.place.tamilName.split(' (')[0],
              x: Math.round(sx),
              y: Math.round(sy),
              isSelected,
              isLandmarkShift:
                m.place.id === 'place-korkai' || m.place.id === 'place-poompuhar',
            });
          }
        } else if (propsRef.current.mode === 'graph' && eng.graphBundle) {
          for (const node of KNOWLEDGE_GRAPH.nodes) {
            const isSelected = propsRef.current.selectedNodeId === node.id;
            if (node.type !== 'thinai' && !isSelected) continue;
            _projVec.set(node.position[0], node.position[1] + 1.1, node.position[2]);
            _projVec.project(camera);
            if (_projVec.z > 1 || _projVec.z < -1) continue;
            const sx = ((_projVec.x + 1) / 2) * w;
            const sy = ((-_projVec.y + 1) / 2) * h;
            if (sx < 40 || sx > w - 40 || sy < 68 || sy > h - 110) continue;
            nextLabels.push({
              id: node.id,
              label: node.label.split(':')[0],
              tamil: node.tamilLabel,
              x: Math.round(sx),
              y: Math.round(sy),
              isSelected,
            });
          }
        }
        setLabels((previous) =>
          labelsEqual(previous, nextLabels) ? previous : nextLabels,
        );
      };

      const requestRender = () => {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = window.requestAnimationFrame(() => {
          if (disposed) return;
          renderDirty = false;
          const eng = engineRef.current;
          let needsAnotherFrame = false;

          if (eng && eng.flying) {
            if (prefersReducedMotion() || isSoftwareGl) {
              camera.position.copy(eng.desiredPos);
              controls.target.copy(eng.desiredTarget);
              eng.flying = false;
            } else {
              const dt = 1 / 60;
              camera.position.x = THREE.MathUtils.damp(
                camera.position.x,
                eng.desiredPos.x,
                5.5,
                dt,
              );
              camera.position.y = THREE.MathUtils.damp(
                camera.position.y,
                eng.desiredPos.y,
                5.5,
                dt,
              );
              camera.position.z = THREE.MathUtils.damp(
                camera.position.z,
                eng.desiredPos.z,
                5.5,
                dt,
              );
              controls.target.x = THREE.MathUtils.damp(
                controls.target.x,
                eng.desiredTarget.x,
                6.0,
                dt,
              );
              controls.target.y = THREE.MathUtils.damp(
                controls.target.y,
                eng.desiredTarget.y,
                6.0,
                dt,
              );
              controls.target.z = THREE.MathUtils.damp(
                controls.target.z,
                eng.desiredTarget.z,
                6.0,
                dt,
              );
              if (
                camera.position.distanceTo(eng.desiredPos) < 0.08 &&
                controls.target.distanceTo(eng.desiredTarget) < 0.08
              ) {
                camera.position.copy(eng.desiredPos);
                controls.target.copy(eng.desiredTarget);
                eng.flying = false;
              } else {
                needsAnotherFrame = true;
              }
            }
          }

          controls.update();
          renderer.render(scene, camera);
          if (!hasRendered) {
            hasRendered = true;
            setReady(true);
          }
          projectDomLabels();

          const done = () => {
            renderBusy = false;
            if (needsAnotherFrame || renderDirty) {
              requestRender();
            }
          };
          if (isSoftwareGl) {
            afterDraw(done);
          } else {
            done();
          }
        });
      };

      const resetCameraForMode = (
        targetMode: 'map' | 'graph',
        instant = false,
      ) => {
        const eng = engineRef.current;
        if (!eng) return;
        if (targetMode === 'map') {
          eng.desiredPos.set(13, 27, 30);
          eng.desiredTarget.set(1.2, 0.5, 2.2);
          controls.maxPolarAngle = Math.PI / 2 - 0.1;
        } else {
          eng.desiredPos.set(0, 14, 34);
          eng.desiredTarget.set(0, 2, 0);
          controls.maxPolarAngle = Math.PI - 0.15;
        }
        if (instant || prefersReducedMotion() || isSoftwareGl) {
          camera.position.copy(eng.desiredPos);
          controls.target.copy(eng.desiredTarget);
          eng.flying = false;
          controls.update();
        } else {
          eng.flying = true;
        }
        requestRender();
      };

      const applyAtmosphere = () => {
        const {
          activeThinai: tId,
          timeOverride: tOver,
          mode: currentMode,
          theme: activeTheme,
        } = propsRef.current;
        const palette = getSceneTheme(activeTheme);
        const thinaiAtmos = TOLKAPPIYAM_MATRIX[tId].atmosphere;
        const timeSpec = tOver !== 'auto' ? SIRUPOLUTHU_MATRIX[tOver] : null;

        _archivalWash.set(palette.archivalWash);

        const baseBg =
          currentMode === 'graph'
            ? palette.graphBackground
            : timeSpec
              ? timeSpec.skyHorizon
              : thinaiAtmos.skyHorizon;
        const fogCol =
          currentMode === 'graph'
            ? palette.graphBackground
            : timeSpec
              ? timeSpec.fogColor
              : thinaiAtmos.fogColor;

        _skyColor.set(baseBg);
        // Blend terrain atmosphere with active theme wash for cohesive readability
        if (currentMode === 'map') {
          _skyColor.lerp(_archivalWash, palette.washWeightMap);
        }
        (scene.background as THREE.Color).copy(_skyColor);
        fog.color
          .set(fogCol)
          .lerp(
            _archivalWash,
            currentMode === 'graph' ? 0.88 : palette.fogWeightMap,
          );
        fog.density = currentMode === 'graph' ? 0.0055 : thinaiAtmos.fogDensity;

        _keyColor.set(timeSpec ? timeSpec.keyLightColor : thinaiAtmos.keyLightColor);
        if (palette.isDark) {
          _keyColor.lerp(_rimColor.set(palette.warmKey), 0.35);
        }
        keyLight.color.copy(_keyColor);
        keyLight.intensity =
          (timeSpec ? timeSpec.keyLightIntensity : thinaiAtmos.keyLightIntensity) *
          (palette.isDark ? 0.88 : 1.0);
        const sunDir = timeSpec ? timeSpec.sunDirection : thinaiAtmos.sunDirection;
        keyLight.position.set(sunDir[0], sunDir[1], sunDir[2]);

        _hemiColor.set(timeSpec ? timeSpec.hemiSkyColor : thinaiAtmos.hemiSkyColor);
        if (palette.isDark) {
          _hemiColor.lerp(_rimColor.set(palette.hemiSky), 0.45);
        }
        hemiLight.color.copy(_hemiColor);
        hemiLight.groundColor.copy(_hemiGroundColor.set(palette.hemiGround));
        hemiLight.intensity = timeSpec
          ? timeSpec.hemiIntensity
          : thinaiAtmos.hemiIntensity;
        rimLight.color.set(palette.coolRim);

        requestRender();
      };

      const applyModeScene = (nextMode: 'map' | 'graph') => {
        const eng = engineRef.current;
        if (!eng) return;

        // Single-context memory safety: dispose inactive mode scene cleanly
        if (nextMode === 'map') {
          if (eng.graphBundle) {
            scene.remove(eng.graphBundle.root);
            eng.graphBundle.dispose();
            eng.graphBundle = null;
          }
          if (!eng.terrainBundle) {
            eng.terrainBundle = buildTamilakamTerrainScene(
              propsRef.current.era,
              renderer.capabilities.getMaxAnisotropy(),
              propsRef.current.theme,
            );
            scene.add(eng.terrainBundle.root);
          }
          eng.terrainBundle.updateTheme(propsRef.current.theme);
          eng.terrainBundle.highlightSelected(propsRef.current.selectedNodeId);
        } else {
          if (eng.terrainBundle) {
            scene.remove(eng.terrainBundle.root);
            eng.terrainBundle.dispose();
            eng.terrainBundle = null;
          }
          if (!eng.graphBundle) {
            eng.graphBundle = buildKnowledgeGraphScene(propsRef.current.theme);
            scene.add(eng.graphBundle.root);
          }
          eng.graphBundle.updateTheme(propsRef.current.theme);
          eng.graphBundle.updateLens(
            propsRef.current.lens,
            propsRef.current.selectedNodeId,
            propsRef.current.highlightedPathIds,
          );
        }

        resetCameraForMode(nextMode, true);
        applyAtmosphere();
      };

      const focusEntity = (nodeId: string) => {
        const eng = engineRef.current;
        if (!eng) return;
        const currentMode = propsRef.current.mode;

        if (currentMode === 'map') {
          let coords: [number, number] | null = null;
          const place = PLACE_MAP[nodeId];
          const poem = POEM_MAP[nodeId];
          if (place) {
            coords = place.coords;
          } else if (poem) {
            // Use attested place if present; otherwise archetypal_region_anchor (camera only!)
            if (poem.attestedPlaces.length > 0 && PLACE_MAP[poem.attestedPlaces[0]]) {
              coords = PLACE_MAP[poem.attestedPlaces[0]].coords;
            } else {
              coords = poem.archetypalRegionAnchor.coords;
            }
          }
          if (coords) {
            const [wx, wz] = latLngToWorld(coords[0], coords[1]);
            const wy = Math.max(
              0.2,
              sampleTerrainElevation(coords[0], coords[1], propsRef.current.era),
            );
            _targetLookAt.set(wx, wy + 0.4, wz);
            _targetCamPos.set(wx + 6.5, wy + 10.5, wz + 11.5);
            eng.desiredTarget.copy(_targetLookAt);
            eng.desiredPos.copy(_targetCamPos);
            eng.flying = true;
            requestRender();
          }
        } else if (eng.graphBundle) {
          const pos = eng.graphBundle.getNodeWorldPosition(nodeId);
          if (pos) {
            eng.desiredTarget.copy(pos);
            eng.desiredPos.set(pos.x + 6, pos.y + 5.5, pos.z + 13);
            eng.flying = true;
            requestRender();
          }
        }
      };

      engineRef.current = {
        camera,
        controls,
        scene,
        renderer,
        keyLight,
        hemiLight,
        fog,
        terrainBundle: null,
        graphBundle: null,
        isSoftwareGl,
        flying: false,
        desiredPos,
        desiredTarget,
        requestRender,
        applyModeScene,
        applyAtmosphere,
        focusEntity,
        resetCameraForMode,
      };

      // Initialize starting scene
      applyModeScene(propsRef.current.mode);
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Cancel camera flights immediately if user takes manual control
      const onControlStart = () => {
        if (engineRef.current) engineRef.current.flying = false;
      };
      const onControlChange = () => {
        requestRender();
      };
      controls.addEventListener('start', onControlStart);
      controls.addEventListener('change', onControlChange);

      // Throttled raycasting on Layer 1
      const raycaster = new THREE.Raycaster();
      raycaster.layers.set(1);
      const pointer = new THREE.Vector2();
      let lastHoverCheck = 0;
      let pointerDownX = 0;
      let pointerDownY = 0;

      const pickAtEvent = (
        ev: PointerEvent,
      ): { nodeId: string; clientX: number; clientY: number } | null => {
        const eng = engineRef.current;
        if (!eng) return null;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        if (propsRef.current.mode === 'map' && eng.terrainBundle) {
          const hits = raycaster.intersectObjects(
            eng.terrainBundle.hitMeshes,
            false,
          );
          if (hits.length > 0 && hits[0].object.userData?.nodeId) {
            return {
              nodeId: String(hits[0].object.userData.nodeId),
              clientX: ev.clientX - rect.left,
              clientY: ev.clientY - rect.top,
            };
          }
        } else if (propsRef.current.mode === 'graph' && eng.graphBundle) {
          const hits = raycaster.intersectObjects(
            eng.graphBundle.instancedMeshes,
            false,
          );
          if (hits.length > 0 && hits[0].instanceId !== undefined) {
            const inst = hits[0].object as THREE.InstancedMesh;
            const list = eng.graphBundle.instanceLookup.get(inst);
            const node = list?.[hits[0].instanceId];
            if (node) {
              return {
                nodeId: node.id,
                clientX: ev.clientX - rect.left,
                clientY: ev.clientY - rect.top,
              };
            }
          }
        }
        return null;
      };

      const onPointerDown = (ev: PointerEvent) => {
        pointerDownX = ev.clientX;
        pointerDownY = ev.clientY;
      };

      const onPointerUp = (ev: PointerEvent) => {
        const moved = Math.hypot(
          ev.clientX - pointerDownX,
          ev.clientY - pointerDownY,
        );
        if (moved > 6) return;
        const picked = pickAtEvent(ev);
        if (picked) {
          onSelectRef.current(picked.nodeId);
        }
      };

      const onPointerMove = (ev: PointerEvent) => {
        const now = performance.now();
        if (now - lastHoverCheck < 55) return;
        lastHoverCheck = now;
        const picked = pickAtEvent(ev);
        if (picked) {
          const node = KNOWLEDGE_GRAPH.nodeMap[picked.nodeId];
          if (node) {
            renderer.domElement.style.cursor = 'pointer';
            setHovered({
              id: node.id,
              label: node.label,
              tamil: node.tamilLabel,
              subtitle: node.summary,
              x: picked.clientX,
              y: picked.clientY,
            });
            return;
          }
        }
        renderer.domElement.style.cursor = 'grab';
        setHovered(null);
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      renderer.domElement.addEventListener('pointermove', onPointerMove);

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onContextRestored = () => {
        setContextLost(false);
        requestRender();
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener(
        'webglcontextrestored',
        onContextRestored,
      );

      const handleResize = () => {
        if (!container) return;
        cachedWidth = container.clientWidth || window.innerWidth;
        cachedHeight = container.clientHeight || window.innerHeight;
        viewportWidthRef.current = window.innerWidth;
        camera.aspect = cachedWidth / cachedHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(cachedWidth, cachedHeight);
        requestRender();
      };
      window.addEventListener('resize', handleResize);
      const resizeObserver =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(handleResize)
          : null;
      resizeObserver?.observe(container);

      const cancelIdlePrewarm = scheduleIdle(() => {
        if (!disposed) {
          engineRef.current?.terrainBundle?.prewarmAlternateEra();
        }
      });

      return () => {
        disposed = true;
        cancelIdlePrewarm();
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        resizeObserver?.disconnect();
        window.removeEventListener('resize', handleResize);
        controls.removeEventListener('start', onControlStart);
        controls.removeEventListener('change', onControlChange);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener(
          'webglcontextrestored',
          onContextRestored,
        );
        controls.dispose();
        engineRef.current?.terrainBundle?.dispose();
        engineRef.current?.graphBundle?.dispose();
        envTexture.dispose();
        renderer.dispose();
        engineRef.current = null;
      };
    }, []);

    // React to Mode switches cleanly inside single WebGL2 context
    useEffect(() => {
      engineRef.current?.applyModeScene(mode);
    }, [mode]);

    // After a view switch, honour a queued "frame this entity" intent. This
    // runs after the mode effect above, so it wins over the default camera.
    useEffect(() => {
      if (!pendingFocusId) return;
      const engine = engineRef.current;
      if (!engine) return;
      engine.focusEntity(pendingFocusId);
      onFocusConsumed?.();
    }, [pendingFocusId, mode, onFocusConsumed]);

    // React to Era paleocoastline morphing
    useEffect(() => {
      const eng = engineRef.current;
      if (eng?.terrainBundle) {
        eng.terrainBundle.updateEra(era);
        eng.requestRender();
      }
    }, [era]);

    // React to Atmosphere (Thinai + Sirupoluthu) without re-rendering on theme toggles
    useEffect(() => {
      const eng = engineRef.current;
      if (!eng) return;
      eng.applyAtmosphere();
    }, [activeThinai, timeOverride]);

    useEffect(() => {
      const applyTheme = (nextTheme: ReturnType<typeof getCurrentTheme>) => {
        propsRef.current.theme = nextTheme;
        const eng = engineRef.current;
        if (!eng) return;
        eng.graphBundle?.updateTheme(nextTheme);
        eng.terrainBundle?.updateTheme(nextTheme);
        eng.applyAtmosphere();
      };
      applyTheme(getCurrentTheme());
      return subscribeTheme(applyTheme);
    }, []);

    // React to Lens, Selected Node, and Highlighted Shortest Path
    useEffect(() => {
      const eng = engineRef.current;
      if (!eng) return;
      if (eng.graphBundle) {
        eng.graphBundle.updateLens(lens, selectedNodeId, highlightedPathIds);
      }
      if (eng.terrainBundle) {
        eng.terrainBundle.highlightSelected(selectedNodeId);
      }
      if (selectedNodeId) {
        eng.focusEntity(selectedNodeId);
      } else {
        eng.requestRender();
      }
    }, [lens, selectedNodeId, highlightedPathIds]);

    if (webglUnavailable) {
      return (
        <div
          className="flex h-full w-full items-center justify-center bg-surface-folio p-8 text-center"
          role="region"
          aria-label={t('errors.viewportRegion')}
        >
          <div className="max-w-md border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-ink">
              {t('errors.webglTitle')}
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              {t('errors.webglBody')}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        className="relative h-full w-full overflow-hidden select-none"
        data-testid="viewport-3d"
        data-view-mode={mode}
        data-era={era}
        data-lens={lens}
      >
        {/* Dedicated empty mount div for Three.js WebGLRenderer */}
        <div ref={mountRef} className="h-full w-full" />

        {/* Semantic DOM landmark labels (zero pixel-baked canvas text) */}
        <div
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          style={{ contain: 'layout style' }}
        >
          {labels.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNode(item.id)}
              style={{
                transform: `translate3d(${item.x}px, ${item.y}px, 0) translate(-50%, -100%)`,
              }}
              className={`pointer-events-auto absolute left-0 top-0 whitespace-nowrap border px-2 py-0.5 text-left transition-colors ${
                item.isSelected
                  ? 'z-20 border-accent bg-accent text-on-accent shadow-[var(--shadow-card)]'
                  : 'border-line-strong bg-surface-elevated/95 text-ink hover:border-accent'
              }`}
              aria-label={`Inspect ${item.label}`}
            >
              <span className="block text-xs font-semibold leading-tight">
                {item.label}
              </span>
              <span
                lang="ta"
                className={`font-tamil-serif block text-xs leading-tight ${
                  item.isSelected ? 'text-on-accent-soft' : 'text-ink-muted'
                }`}
              >
                {item.tamil}
              </span>
            </button>
          ))}
        </div>

        {/* First-frame loading state */}
        {!ready && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-surface/70"
          >
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-accent"
              />
              {t('errors.buildingScene')}
            </div>
          </div>
        )}

        {/* Hover Tooltip */}
        {hovered && (
          <div
            className="pointer-events-none absolute z-20 max-w-xs border border-line-strong bg-surface-elevated px-3 py-2 shadow-[var(--shadow-card)]"
            style={{
              left: Math.min(hovered.x + 14, viewportWidthRef.current - 280),
              top: Math.max(hovered.y - 68, 72),
            }}
          >
            <div className="text-xs font-semibold text-ink">
              {hovered.label}
            </div>
            <div lang="ta" className="font-tamil-serif text-xs text-accent">
              {hovered.tamil}
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-snug text-ink-muted">
              {hovered.subtitle}
            </p>
          </div>
        )}

        {/* Context Lost Recovery Overlay */}
        {contextLost && (
          <div
            className="absolute inset-0 z-30 flex items-center justify-center bg-surface/90 p-6"
            role="alert"
          >
            <div className="max-w-sm border border-line-strong bg-surface-elevated p-5 text-center">
              <p className="font-display text-xl font-semibold text-ink">
                {t('errors.contextLostTitle')}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {t('errors.contextLostBody')}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  },
);

// Prop changes (audio volume, dock toggles, ...) re-render App frequently; the
// viewport's heavy work lives in effects, so memoizing avoids wasted reconciling.
export const Viewport3D = memo(Viewport3DImpl);
