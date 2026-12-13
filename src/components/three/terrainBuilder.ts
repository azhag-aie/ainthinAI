import * as THREE from 'three';
import { POLITY_SPHERES, SANGAM_GAZETTEER } from '../../data/gazetteer';
import { TOLKAPPIYAM_MATRIX } from '../../data/tolkappiyamMatrix';
import type { EraMode, PlaceRecord, ThinaiId } from '../../data/types';
import type { ThemeId } from '../../theme';
import { getSceneTheme } from './sceneTheme';
import {
  classifyTerrainBiome,
  getEastCoastLng,
  latLngToWorld,
  SANGAM_RIVERS,
  sampleTerrainElevation,
  sampleTerrainSurfacePoint,
  TAMILAKAM_BOUNDS,
  TERRAIN_WORLD_DEPTH,
  TERRAIN_WORLD_WIDTH,
} from '../../engine/terrainMath';

export interface TerrainMarkerRef {
  place: PlaceRecord;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  beaconRing: THREE.Mesh;
  worldPos: THREE.Vector3;
}

export interface TerrainSceneBundle {
  root: THREE.Group;
  terrainMesh: THREE.Mesh;
  oceanMesh: THREE.Mesh;
  paleoContourEarly: THREE.Line;
  paleoContourModern: THREE.Line;
  markers: TerrainMarkerRef[];
  hitMeshes: THREE.Object3D[];
  polityGroup: THREE.Group;
  updateEra: (era: EraMode) => void;
  prewarmAlternateEra: () => void;
  highlightSelected: (selectedId: string | null) => void;
  updateTheme: (theme: ThemeId) => void;
  dispose: () => void;
}

const BIOME_COLORS: Record<ThinaiId, THREE.Color> = {
  kurinji: new THREE.Color('#35584E'), // Deep Western Ghats montane pine
  mullai: new THREE.Color('#5A7B56'), // Monsoon pastoral woodland
  marutam: new THREE.Color('#B7A36B'), // Fertile warm riverine plain
  neytal: new THREE.Color('#D5C6A3'), // Coastal littoral sand & salt-flats
  palai: new THREE.Color('#BA835A'), // Sun-baked ochre scrubland
};

const OCEAN_FLOOR_COLOR = new THREE.Color('#2B4E61');
const PEAK_MIST_COLOR = new THREE.Color('#6F827B');

let cachedBumpPixels: Uint8Array | null = null;

function getReliefBumpPixels(size: number): Uint8Array {
  if (cachedBumpPixels) return cachedBumpPixels;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const v =
        128 +
        Math.sin(x * 0.28 + y * 0.19) * 18 +
        Math.cos(x * 0.53 - y * 0.41) * 12 +
        Math.sin((x + y) * 0.85) * 7;
      const c = Math.max(0, Math.min(255, Math.round(v)));
      data[idx] = c;
      data[idx + 1] = c;
      data[idx + 2] = c;
      data[idx + 3] = 255;
    }
  }
  cachedBumpPixels = data;
  return data;
}

function createReliefBumpTexture(): THREE.DataTexture {
  const size = 256;
  const tex = new THREE.DataTexture(
    getReliefBumpPixels(size),
    size,
    size,
    THREE.RGBAFormat,
  );
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function createSoftRadialDiscTexture(hexColor: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, `${hexColor}44`);
    grad.addColorStop(0.55, `${hexColor}24`);
    grad.addColorStop(1, `${hexColor}00`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface LandmarkAssets {
  stoneMat: THREE.MeshStandardMaterial;
  bronzeMat: THREE.MeshStandardMaterial;
  accentMats: Map<ThinaiId, THREE.MeshStandardMaterial>;
  baseGeom: THREE.CylinderGeometry;
  geometries: THREE.BufferGeometry[];
}

function createLandmarkAssets(): LandmarkAssets {
  const baseGeom = new THREE.CylinderGeometry(0.46, 0.58, 0.16, 8);
  return {
    stoneMat: new THREE.MeshStandardMaterial({
      color: '#D7CBB8',
      roughness: 0.82,
      metalness: 0.08,
    }),
    bronzeMat: new THREE.MeshStandardMaterial({
      color: '#A76A34',
      roughness: 0.28,
      metalness: 0.78,
    }),
    accentMats: new Map(),
    baseGeom,
    geometries: [baseGeom],
  };
}

function getAccentMat(assets: LandmarkAssets, thinai: ThinaiId): THREE.MeshStandardMaterial {
  let mat = assets.accentMats.get(thinai);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: TOLKAPPIYAM_MATRIX[thinai].color,
      roughness: 0.42,
      metalness: 0.25,
    });
    assets.accentMats.set(thinai, mat);
  }
  return mat;
}

/**
 * Builds composite 3–12 part procedural landmarks pivoted at bottom-center (y = 0)
 * so every site sits flush on the Tamilakam relief surface with varied roughness/metalness.
 */
function createPlaceLandmarkGroup(place: PlaceRecord, assets: LandmarkAssets): THREE.Group {
  const group = new THREE.Group();
  const { stoneMat, bronzeMat } = assets;
  const accentMat = getAccentMat(assets, place.thinai);
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    assets.geometries.push(g);
    return g;
  };

  // Base plinth grounded flush on terrain
  const base = new THREE.Mesh(assets.baseGeom, stoneMat);
  base.position.y = 0.08;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  if (place.landmarkType === 'peak') {
    // Stepped mountain shrine & bronze vel finial (4 parts)
    const tier1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 0.62, 4)), accentMat);
    tier1.position.y = 0.45;
    tier1.rotation.y = Math.PI / 4;
    tier1.castShadow = true;
    const collar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.22, 0.18, 6)), stoneMat);
    collar.position.y = 0.76;
    const finial = new THREE.Mesh(track(new THREE.ConeGeometry(0.09, 0.36, 6)), bronzeMat);
    finial.position.y = 1.02;
    group.add(tier1, collar, finial);
  } else if (place.landmarkType === 'fort') {
    // Parambu granite bastion + ramparts + banner spire (6 parts)
    const keep = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.46, 0.56)), stoneMat);
    keep.position.y = 0.38;
    keep.castShadow = true;
    const parapet = new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.12, 0.64)), accentMat);
    parapet.position.y = 0.64;
    const turret = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 0.36, 8)), stoneMat);
    turret.position.y = 0.86;
    const spire = new THREE.Mesh(track(new THREE.ConeGeometry(0.12, 0.28, 8)), bronzeMat);
    spire.position.y = 1.15;
    group.add(keep, parapet, turret, spire);
  } else if (place.landmarkType === 'capital') {
    // Tiered Sangam temple gopuram / royal hall silhouette (6 parts)
    const hall = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.34, 0.46)), stoneMat);
    hall.position.y = 0.33;
    hall.castShadow = true;
    const tier2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.28, 0.36)), accentMat);
    tier2.position.y = 0.64;
    const tier3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.22, 0.26)), stoneMat);
    tier3.position.y = 0.88;
    const barrelRoof = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 12)),
      bronzeMat,
    );
    barrelRoof.rotation.z = Math.PI / 2;
    barrelRoof.position.y = 1.06;
    group.add(hall, tier2, tier3, barrelRoof);
  } else if (place.landmarkType === 'port') {
    // Brick wharf + Sangam beacon tower + bronze flame lantern (5 parts)
    const wharf = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.14, 0.32)), stoneMat);
    wharf.position.set(0.12, 0.21, 0);
    const tower = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.24, 0.72, 10)), stoneMat);
    tower.position.y = 0.52;
    tower.castShadow = true;
    const gallery = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.2, 0.1, 10)), accentMat);
    gallery.position.y = 0.9;
    const lantern = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.14, 0)), bronzeMat);
    lantern.position.y = 1.08;
    group.add(wharf, tower, gallery, lantern);
  } else {
    // Industrial crucible forge (Kodumanal) (4 parts)
    const hearth = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 0.32, 8)), accentMat);
    hearth.position.y = 0.32;
    const chimney = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.22, 0.56, 8)), stoneMat);
    chimney.position.y = 0.7;
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.04, 8, 16)), bronzeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.98;
    group.add(hearth, chimney, rim);
  }

  return group;
}

function buildEastCoastRibbon(era: EraMode, colorHex: string): THREE.Line {
  const points: THREE.Vector3[] = [];
  for (let lat = 8.12; lat <= 13.5; lat += 0.08) {
    const lng = getEastCoastLng(lat, era);
    const [wx, wz] = latLngToWorld(lat, lng);
    points.push(new THREE.Vector3(wx, 0.12, wz));
  }
  const geom = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.72,
  });
  return new THREE.Line(geom, mat);
}

export function buildTamilakamTerrainScene(
  initialEra: EraMode,
  maxAnisotropy: number,
  initialTheme: ThemeId = 'paper',
): TerrainSceneBundle {
  let palette = getSceneTheme(initialTheme);
  let lastSelectedId: string | null = null;
  const root = new THREE.Group();
  root.name = 'TamilakamTerrainRoot';

  const segX = 148;
  const segZ = 138;
  const terrainGeom = new THREE.PlaneGeometry(
    TERRAIN_WORLD_WIDTH,
    TERRAIN_WORLD_DEPTH,
    segX,
    segZ,
  );
  terrainGeom.rotateX(-Math.PI / 2);

  const posAttr = terrainGeom.attributes.position as THREE.BufferAttribute;
  const colorArray = new Float32Array(posAttr.count * 3);
  terrainGeom.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

  const bumpTex = createReliefBumpTexture();
  bumpTex.anisotropy = maxAnisotropy;

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.86,
    metalness: 0.04,
    bumpMap: bumpTex,
    bumpScale: 0.08,
  });

  const terrainMesh = new THREE.Mesh(terrainGeom, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = false;
  root.add(terrainMesh);

  // Extended ocean plane fading smoothly into horizon fog
  const oceanGeom = new THREE.PlaneGeometry(TERRAIN_WORLD_WIDTH * 4.5, TERRAIN_WORLD_DEPTH * 4.5);
  oceanGeom.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: palette.oceanSurface,
    roughness: 0.28,
    metalness: 0.18,
    bumpMap: bumpTex,
    bumpScale: 0.025,
    transparent: true,
    opacity: 0.92,
  });
  const oceanMesh = new THREE.Mesh(oceanGeom, oceanMat);
  oceanMesh.position.y = 0.0;
  oceanMesh.receiveShadow = true;
  root.add(oceanMesh);

  // Paleocoastline comparison ribbons (Early Sangam gold vs Modern slate)
  const paleoContourEarly = buildEastCoastRibbon('early-sangam', '#D69F4E');
  const paleoContourModern = buildEastCoastRibbon('modern', '#5C7685');
  paleoContourEarly.position.y = 0.08;
  paleoContourModern.position.y = 0.05;
  root.add(paleoContourEarly, paleoContourModern);

  // Sangam Rivers (TubeGeometry draped cleanly over elevation)
  const riverMat = new THREE.MeshStandardMaterial({
    color: '#4E8DAA',
    roughness: 0.25,
    metalness: 0.15,
  });
  const riverGeoms: THREE.BufferGeometry[] = [];
  for (const river of SANGAM_RIVERS) {
    const pts = river.points.map(([lat, lng]) => {
      const [wx, wz] = latLngToWorld(lat, lng);
      const wy = Math.max(0.08, sampleTerrainElevation(lat, lng, 'early-sangam')) + 0.06;
      return new THREE.Vector3(wx, wy, wz);
    });
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 36, 0.09, 6, false);
    riverGeoms.push(tube);
    const riverMesh = new THREE.Mesh(tube, riverMat);
    root.add(riverMesh);
  }

  // Soft-gradient Polity Spheres (avoiding hard anachronistic nation borders)
  const polityGroup = new THREE.Group();
  const polityTextures: THREE.Texture[] = [];
  const polityGeoms: THREE.BufferGeometry[] = [];
  const polityMats: THREE.Material[] = [];
  for (const polity of POLITY_SPHERES) {
    const [wx, wz] = latLngToWorld(polity.center[0], polity.center[1]);
    const radiusWorld = (polity.radiusDeg / 7.5) * TERRAIN_WORLD_WIDTH;
    const discGeom = new THREE.CircleGeometry(radiusWorld, 36);
    discGeom.rotateX(-Math.PI / 2);
    const tex = createSoftRadialDiscTexture(polity.color);
    const discMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    polityTextures.push(tex);
    polityGeoms.push(discGeom);
    polityMats.push(discMat);
    const disc = new THREE.Mesh(discGeom, discMat);
    disc.position.set(wx, 0.52, wz);
    polityGroup.add(disc);
  }
  root.add(polityGroup);

  // Verified 12 Gazetteer Composite Landmarks (fixed coordinates across eras!)
  const landmarkAssets = createLandmarkAssets();
  const markers: TerrainMarkerRef[] = [];
  const hitMeshes: THREE.Object3D[] = [];
  const hitGeom = new THREE.SphereGeometry(0.95, 10, 8);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const ringGeom = new THREE.RingGeometry(0.62, 0.84, 24);
  ringGeom.rotateX(-Math.PI / 2);

  for (const place of SANGAM_GAZETTEER) {
    const [wx, wz] = latLngToWorld(place.coords[0], place.coords[1]);
    const baseElev = Math.max(0.14, sampleTerrainElevation(place.coords[0], place.coords[1], initialEra));
    const landmarkGroup = createPlaceLandmarkGroup(place, landmarkAssets);
    landmarkGroup.position.set(wx, baseElev, wz);
    root.add(landmarkGroup);

    // Ground contact / selection ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: TOLKAPPIYAM_MATRIX[place.thinai].color,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beaconRing = new THREE.Mesh(ringGeom, ringMat);
    beaconRing.position.set(wx, baseElev + 0.05, wz);
    root.add(beaconRing);

    const hitMesh = new THREE.Mesh(hitGeom, hitMat);
    hitMesh.position.set(wx, baseElev + 0.6, wz);
    hitMesh.userData = { nodeId: place.id, kind: 'place' };
    hitMesh.layers.set(1);
    root.add(hitMesh);
    hitMeshes.push(hitMesh);

    markers.push({
      place,
      group: landmarkGroup,
      hitMesh,
      beaconRing,
      worldPos: new THREE.Vector3(wx, baseElev, wz),
    });
  }

  const colorAttr = terrainGeom.attributes.color as THREE.BufferAttribute;
  const normalAttr = terrainGeom.attributes.normal as THREE.BufferAttribute;
  const posArr = posAttr.array as Float32Array;
  const colorArr = colorAttr.array as Float32Array;
  const normalArr = normalAttr.array as Float32Array;
  const scratchColor = new THREE.Color();
  const shallowShelfColor = new THREE.Color('#3C6E82');
  const minLng = TAMILAKAM_BOUNDS.minLng;
  const spanLng = TAMILAKAM_BOUNDS.maxLng - minLng;
  const maxLat = TAMILAKAM_BOUNDS.maxLat;
  const spanLat = maxLat - TAMILAKAM_BOUNDS.minLat;
  const invW = 1 / TERRAIN_WORLD_WIDTH;
  const invD = 1 / TERRAIN_WORLD_DEPTH;
  const sampleOut = { elevation: 0, coastDist: 0 };

  interface EraSurfaceCache {
    heights: Float32Array;
    colors: Float32Array;
    normals: Float32Array;
  }

  /**
   * Coastline/elevation sampling (~20k vertices x analytic math) computed
   * lazily per era on first display and cached with vertex normals so era
   * toggles copy Float32Arrays directly without recomputing normals.
   */
  const computeEraSurface = (era: EraMode): EraSurfaceCache => {
    const count = posAttr.count;
    const heights = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const wx = posArr[i3];
      const wz = posArr[i3 + 2];
      const lng = minLng + (wx * invW + 0.5) * spanLng;
      const lat = maxLat - (wz * invD + 0.5) * spanLat;
      sampleTerrainSurfacePoint(lat, lng, era, sampleOut);
      const elev = sampleOut.elevation;
      const coastDist = sampleOut.coastDist;
      heights[i] = elev;
      posArr[i3 + 1] = elev;

      if (coastDist <= -0.06) {
        scratchColor.copy(OCEAN_FLOOR_COLOR);
      } else if (coastDist <= 0) {
        const t = Math.max(0, Math.min(1, (coastDist + 0.06) / 0.06));
        scratchColor.copy(OCEAN_FLOOR_COLOR).lerp(shallowShelfColor, t);
      } else {
        const biome = classifyTerrainBiome(lat, lng, elev, coastDist);
        scratchColor.copy(BIOME_COLORS[biome]);
        if (elev > 2.3) {
          scratchColor.lerp(PEAK_MIST_COLOR, Math.min(0.42, (elev - 2.3) * 0.22));
        }
        // Smooth littoral sand transition from shoreline inland
        if (coastDist < 0.1) {
          const sandMix = 1 - coastDist / 0.1;
          scratchColor.lerp(BIOME_COLORS.neytal, sandMix * 0.65);
        }
      }
      colors[i3] = scratchColor.r;
      colors[i3 + 1] = scratchColor.g;
      colors[i3 + 2] = scratchColor.b;
    }
    terrainGeom.computeVertexNormals();
    const normals = new Float32Array(normalArr);
    return { heights, colors, normals };
  };

  const eraSurfaces: Partial<Record<EraMode, EraSurfaceCache>> = {};
  let activeEra: EraMode = initialEra;

  const groundMarkers = (era: EraMode) => {
    // Update marker Y grounding cleanly while keeping lat/lng horizontally FIXED
    for (const m of markers) {
      const elev = Math.max(
        0.12,
        sampleTerrainElevation(m.place.coords[0], m.place.coords[1], era),
      );
      m.group.position.y = elev;
      m.beaconRing.position.y = elev + 0.05;
      m.hitMesh.position.y = elev + 0.6;
      m.worldPos.y = elev;
    }
  };

  const updateEra = (era: EraMode) => {
    activeEra = era;
    let surface = eraSurfaces[era];
    if (!surface) {
      surface = computeEraSurface(era);
      eraSurfaces[era] = surface;
    } else {
      for (let i = 0; i < posAttr.count; i++) {
        posArr[i * 3 + 1] = surface.heights[i];
      }
      normalArr.set(surface.normals);
    }
    colorArr.set(surface.colors);
    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
    normalAttr.needsUpdate = true;

    groundMarkers(era);

    // Highlight active era's coastline contour
    (paleoContourEarly.material as THREE.LineBasicMaterial).opacity =
      era === 'early-sangam' ? 0.92 : 0.25;
    (paleoContourModern.material as THREE.LineBasicMaterial).opacity =
      era === 'modern' ? 0.85 : 0.3;
    polityGroup.visible = era === 'early-sangam';
  };

  const prewarmAlternateEra = () => {
    const otherEra: EraMode = activeEra === 'early-sangam' ? 'modern' : 'early-sangam';
    if (eraSurfaces[otherEra]) return;
    eraSurfaces[otherEra] = computeEraSurface(otherEra);
    const activeSurf = eraSurfaces[activeEra];
    if (activeSurf) {
      for (let i = 0; i < posAttr.count; i++) {
        posArr[i * 3 + 1] = activeSurf.heights[i];
      }
      normalArr.set(activeSurf.normals);
    }
  };

  const highlightSelected = (selectedId: string | null) => {
    lastSelectedId = selectedId;
    for (const m of markers) {
      const isSelected = m.place.id === selectedId;
      m.group.scale.setScalar(isSelected ? 1.38 : 1.0);
      m.beaconRing.scale.setScalar(isSelected ? 1.75 : 1.0);
      const mat = m.beaconRing.material as THREE.MeshBasicMaterial;
      mat.opacity = isSelected ? 0.95 : 0.55;
      mat.color.set(
        isSelected
          ? palette.selection
          : palette.thinaiColors[m.place.thinai],
      );
    }
  };

  const updateTheme = (theme: ThemeId) => {
    palette = getSceneTheme(theme);
    oceanMat.color.set(palette.oceanSurface);
    highlightSelected(lastSelectedId);
  };

  updateEra(initialEra);

  const dispose = () => {
    terrainGeom.dispose();
    terrainMat.dispose();
    bumpTex.dispose();
    oceanGeom.dispose();
    oceanMat.dispose();
    paleoContourEarly.geometry.dispose();
    (paleoContourEarly.material as THREE.Material).dispose();
    paleoContourModern.geometry.dispose();
    (paleoContourModern.material as THREE.Material).dispose();
    riverGeoms.forEach((g) => g.dispose());
    riverMat.dispose();
    polityTextures.forEach((t) => t.dispose());
    polityGeoms.forEach((g) => g.dispose());
    polityMats.forEach((m) => m.dispose());
    hitGeom.dispose();
    hitMat.dispose();
    ringGeom.dispose();
    markers.forEach((m) => {
      (m.beaconRing.material as THREE.Material).dispose();
    });
    landmarkAssets.geometries.forEach((g) => g.dispose());
    landmarkAssets.stoneMat.dispose();
    landmarkAssets.bronzeMat.dispose();
    landmarkAssets.accentMats.forEach((m) => m.dispose());
  };

  return {
    root,
    terrainMesh,
    oceanMesh,
    paleoContourEarly,
    paleoContourModern,
    markers,
    hitMeshes,
    polityGroup,
    updateEra,
    prewarmAlternateEra,
    highlightSelected,
    updateTheme,
    dispose,
  };
}
