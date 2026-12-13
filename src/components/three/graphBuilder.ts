import * as THREE from 'three';
import { KNOWLEDGE_GRAPH } from '../../data/corpus';
import type {
  GraphEdgeType,
  GraphLens,
  GraphNode,
  ShapeGlyph,
} from '../../data/types';
import type { ThemeId } from '../../theme';
import { getSceneTheme, type SceneThemePalette } from './sceneTheme';

export interface GraphSceneBundle {
  root: THREE.Group;
  instancedMeshes: THREE.InstancedMesh[];
  instanceLookup: Map<THREE.InstancedMesh, GraphNode[]>;
  selectionHalo: THREE.Mesh;
  updateLens: (
    lens: GraphLens,
    selectedNodeId: string | null,
    highlightedPathIds?: string[],
  ) => void;
  updateTheme: (theme: ThemeId) => void;
  getNodeWorldPosition: (nodeId: string) => THREE.Vector3 | null;
  dispose: () => void;
}

const GLYPH_FAMILIES: ShapeGlyph[] = [
  'peak',
  'leaf',
  'field',
  'wave',
  'arid',
  'crest',
];

function createGlyphGeometry(glyph: ShapeGlyph): THREE.BufferGeometry {
  switch (glyph) {
    case 'peak':
      return new THREE.ConeGeometry(0.68, 1.2, 4); // Kurinji peak triangle
    case 'leaf':
      return new THREE.OctahedronGeometry(0.65, 0); // Mullai leaf diamond
    case 'field':
      return new THREE.BoxGeometry(0.95, 0.95, 0.95); // Marutam field square
    case 'wave':
      return new THREE.SphereGeometry(0.58, 18, 14); // Neytal wave circle
    case 'arid':
      return new THREE.CylinderGeometry(0.56, 0.56, 0.96, 6); // Palai arid hexagon
    case 'crest':
    default:
      return new THREE.CylinderGeometry(0.46, 0.62, 1.05, 8); // Puram / Poet / Patron crest
  }
}

function getNodeColorHex(
  node: GraphNode,
  palette: SceneThemePalette,
): string {
  if (node.thinai === 'puram') return palette.thinaiColors.puram;
  return palette.thinaiColors[node.thinai];
}

function getNodeScale(node: GraphNode): number {
  switch (node.type) {
    case 'thinai':
      return 1.78;
    case 'poem':
      return 1.26;
    case 'place':
      return 1.2;
    case 'patron':
      return 1.1;
    default:
      return 0.96;
  }
}

function edgeMatchesLens(edgeType: GraphEdgeType, lens: GraphLens): boolean {
  if (lens === 'literal') {
    return (
      edgeType === 'BELONGS_TO_THINAI' ||
      edgeType === 'COMPOSED_BY' ||
      edgeType === 'PRAISES_PATRON' ||
      edgeType === 'ATTESTED_AT' ||
      edgeType === 'CONTAINS_KARU' ||
      edgeType === 'THINAI_MAYAKKAM_WITH'
    );
  }
  if (lens === 'ullurai') {
    return edgeType === 'ULLURAI_MAPS' || edgeType === 'THINAI_MAYAKKAM_WITH';
  }
  if (lens === 'iraicchi') {
    return edgeType === 'IRAICCHI_RESONATES' || edgeType === 'CONTAINS_KARU';
  }
  return edgeType === 'RESONATES_WITH' || edgeType === 'BELONGS_TO_THINAI';
}

/**
 * Builds the 3D Knowledge Graph using 6 THREE.InstancedMesh silhouette families
 * (WCAG SC 1.4.1 non-color encoding) and a single THREE.LineSegments BufferGeometry
 * supporting instant (< 16 ms) Literal / Uḷḷuṟai / Iṟaicchi / Resonance lens swaps.
 */
export function buildKnowledgeGraphScene(
  initialTheme: ThemeId = 'paper',
): GraphSceneBundle {
  let palette = getSceneTheme(initialTheme);
  let lastLens: GraphLens = 'literal';
  let lastSelectedId: string | null = null;
  let lastPathIds: string[] = [];
  let instancesInitialized = false;

  const root = new THREE.Group();
  root.name = 'AinthinaiGraphRoot';

  const instancedMeshes: THREE.InstancedMesh[] = [];
  const instanceLookup = new Map<THREE.InstancedMesh, GraphNode[]>();
  const nodeToInstance = new Map<
    string,
    { mesh: THREE.InstancedMesh; index: number; node: GraphNode }
  >();

  // Subtle architectural compass rings grounding the 3D constellation
  const guideMat = new THREE.LineBasicMaterial({
    color: palette.compassRing,
    transparent: true,
    opacity: 0.3,
  });
  const guideGeoms: THREE.BufferGeometry[] = [];
  for (const radius of [10, 17]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, -8.5, Math.sin(a) * radius));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    guideGeoms.push(g);
    root.add(new THREE.Line(g, guideMat));
  }

  // Group nodes by non-color silhouette family
  const buckets = new Map<ShapeGlyph, GraphNode[]>();
  for (const glyph of GLYPH_FAMILIES) buckets.set(glyph, []);
  for (const node of KNOWLEDGE_GRAPH.nodes) {
    buckets.get(node.glyph)?.push(node);
  }

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (const glyph of GLYPH_FAMILIES) {
    const groupNodes = buckets.get(glyph) ?? [];
    if (groupNodes.length === 0) continue;

    const geom = createGlyphGeometry(glyph);
    const mat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.34,
      metalness: 0.14,
    });
    const inst = new THREE.InstancedMesh(geom, mat, groupNodes.length);
    inst.frustumCulled = false;
    // Keep Layer 0 enabled for camera rendering while enabling Layer 1 for raycasting
    inst.layers.enable(1);

    groupNodes.forEach((node, idx) => {
      dummy.position.set(node.position[0], node.position[1], node.position[2]);
      dummy.rotation.set(0, (idx * 0.7) % (Math.PI * 2), 0);
      dummy.scale.setScalar(getNodeScale(node));
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      color.set(getNodeColorHex(node, palette));
      inst.setColorAt(idx, color);
      nodeToInstance.set(node.id, { mesh: inst, index: idx, node });
    });

    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();

    root.add(inst);
    instancedMeshes.push(inst);
    instanceLookup.set(inst, groupNodes);
  }

  // Single LineSegments BufferGeometry for all edges (instant lens color/visibility swaps)
  const edgeCount = KNOWLEDGE_GRAPH.edges.length;
  const edgePositions = new Float32Array(edgeCount * 2 * 3);
  const edgeColors = new Float32Array(edgeCount * 2 * 3);
  const edgePairKeys = new Array<string>(edgeCount);

  KNOWLEDGE_GRAPH.edges.forEach((edge, i) => {
    edgePairKeys[i] =
      edge.source < edge.target
        ? `${edge.source}--${edge.target}`
        : `${edge.target}--${edge.source}`;
    const src = KNOWLEDGE_GRAPH.nodeMap[edge.source];
    const tgt = KNOWLEDGE_GRAPH.nodeMap[edge.target];
    if (!src || !tgt) return;
    const base = i * 6;
    edgePositions[base] = src.position[0];
    edgePositions[base + 1] = src.position[1];
    edgePositions[base + 2] = src.position[2];
    edgePositions[base + 3] = tgt.position[0];
    edgePositions[base + 4] = tgt.position[1];
    edgePositions[base + 5] = tgt.position[2];
  });

  const edgeGeom = new THREE.BufferGeometry();
  edgeGeom.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
  edgeGeom.setAttribute('color', new THREE.BufferAttribute(edgeColors, 3));

  const edgeMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
  });
  const edgeLines = new THREE.LineSegments(edgeGeom, edgeMat);
  edgeLines.frustumCulled = false;
  root.add(edgeLines);

  // Selection halo ring
  const haloGeom = new THREE.TorusGeometry(1.15, 0.08, 12, 32);
  const haloMat = new THREE.MeshBasicMaterial({
    color: palette.selection,
    transparent: true,
    opacity: 0.9,
  });
  const selectionHalo = new THREE.Mesh(haloGeom, haloMat);
  selectionHalo.visible = false;
  root.add(selectionHalo);

  const cActive = new THREE.Color(palette.edgeActive);
  const cUllurai = new THREE.Color(palette.edgeUllurai);
  const cIraicchi = new THREE.Color(palette.edgeIraicchi);
  const cResonance = new THREE.Color(palette.edgeResonance);
  const cLiteral = new THREE.Color(palette.edgeLiteral);
  const cMuted = new THREE.Color(palette.edgeMuted);
  const cPath = new THREE.Color(palette.edgePath);
  const tmpColor = new THREE.Color();

  const updateNodeInstance = (
    nodeId: string,
    isSelected: boolean,
    isInPath: boolean,
  ) => {
    const info = nodeToInstance.get(nodeId);
    if (!info) return;
    const baseScale = getNodeScale(info.node);
    const scaleMul = isSelected ? 1.48 : isInPath ? 1.3 : 1.0;

    dummy.position.set(
      info.node.position[0],
      info.node.position[1],
      info.node.position[2],
    );
    dummy.rotation.set(0, (info.index * 0.7) % (Math.PI * 2), 0);
    dummy.scale.setScalar(baseScale * scaleMul);
    dummy.updateMatrix();
    info.mesh.setMatrixAt(info.index, dummy.matrix);

    tmpColor.set(
      isSelected
        ? palette.selection
        : isInPath
          ? palette.pathNode
          : getNodeColorHex(info.node, palette),
    );
    info.mesh.setColorAt(info.index, tmpColor);
    info.mesh.instanceMatrix.needsUpdate = true;
    if (info.mesh.instanceColor) info.mesh.instanceColor.needsUpdate = true;
  };

  const applyLensInternal = (
    lens: GraphLens,
    selectedNodeId: string | null,
    highlightedPathIds: string[],
    forceAllInstances: boolean,
  ) => {
    const prevSelectedId = lastSelectedId;
    const prevHadPath = lastPathIds.length > 0;
    lastLens = lens;
    lastSelectedId = selectedNodeId;
    lastPathIds = highlightedPathIds;
    const hasPath = highlightedPathIds.length > 0;
    const pathEdgePairs = hasPath ? new Set<string>() : null;
    if (pathEdgePairs) {
      for (let i = 0; i < highlightedPathIds.length - 1; i++) {
        const a = highlightedPathIds[i];
        const b = highlightedPathIds[i + 1];
        pathEdgePairs.add(a < b ? `${a}--${b}` : `${b}--${a}`);
      }
    }

    const colAttr = edgeGeom.attributes.color as THREE.BufferAttribute;
    KNOWLEDGE_GRAPH.edges.forEach((edge, i) => {
      const isOnPath = pathEdgePairs ? pathEdgePairs.has(edgePairKeys[i]) : false;
      const isConnectedToSelected =
        selectedNodeId !== null &&
        (edge.source === selectedNodeId || edge.target === selectedNodeId);
      const inLens = edgeMatchesLens(edge.type, lens);

      if (isOnPath) {
        tmpColor.copy(cPath);
      } else if (edge.type === 'ULLURAI_MAPS' && (lens === 'ullurai' || isConnectedToSelected)) {
        tmpColor.copy(cUllurai);
      } else if (edge.type === 'IRAICCHI_RESONATES' && (lens === 'iraicchi' || isConnectedToSelected)) {
        tmpColor.copy(cIraicchi);
      } else if (edge.type === 'RESONATES_WITH' && (lens === 'resonance' || isConnectedToSelected)) {
        tmpColor.copy(cResonance);
      } else if (isConnectedToSelected && inLens) {
        tmpColor.copy(cActive);
      } else if (inLens) {
        tmpColor.copy(cLiteral);
      } else {
        tmpColor.copy(cMuted);
      }

      colAttr.setXYZ(i * 2, tmpColor.r, tmpColor.g, tmpColor.b);
      colAttr.setXYZ(i * 2 + 1, tmpColor.r, tmpColor.g, tmpColor.b);
    });
    colAttr.needsUpdate = true;

    // Emphasize selected node & active lens participants; diff O(1) when no path is active
    if (!instancesInitialized || forceAllInstances || hasPath || prevHadPath) {
      instancesInitialized = true;
      const pathSet = hasPath ? new Set(highlightedPathIds) : null;
      for (const [nodeId, info] of nodeToInstance.entries()) {
        const isSelected = nodeId === selectedNodeId;
        const isInPath = pathSet ? pathSet.has(nodeId) : false;
        const baseScale = getNodeScale(info.node);
        const scaleMul = isSelected ? 1.48 : isInPath ? 1.3 : 1.0;

        dummy.position.set(
          info.node.position[0],
          info.node.position[1],
          info.node.position[2],
        );
        dummy.rotation.set(0, (info.index * 0.7) % (Math.PI * 2), 0);
        dummy.scale.setScalar(baseScale * scaleMul);
        dummy.updateMatrix();
        info.mesh.setMatrixAt(info.index, dummy.matrix);

        tmpColor.set(
          isSelected
            ? palette.selection
            : isInPath
              ? palette.pathNode
              : getNodeColorHex(info.node, palette),
        );
        info.mesh.setColorAt(info.index, tmpColor);
      }

      for (const inst of instancedMeshes) {
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      }
    } else if (prevSelectedId !== selectedNodeId) {
      if (prevSelectedId) updateNodeInstance(prevSelectedId, false, false);
      if (selectedNodeId) updateNodeInstance(selectedNodeId, true, false);
    }

    if (selectedNodeId && KNOWLEDGE_GRAPH.nodeMap[selectedNodeId]) {
      const p = KNOWLEDGE_GRAPH.nodeMap[selectedNodeId].position;
      selectionHalo.position.set(p[0], p[1], p[2]);
      selectionHalo.visible = true;
    } else {
      selectionHalo.visible = false;
    }
  };

  const updateLens = (
    lens: GraphLens,
    selectedNodeId: string | null,
    highlightedPathIds: string[] = [],
  ) => {
    applyLensInternal(lens, selectedNodeId, highlightedPathIds, false);
  };

  const updateTheme = (theme: ThemeId) => {
    palette = getSceneTheme(theme);
    guideMat.color.set(palette.compassRing);
    haloMat.color.set(palette.selection);
    cActive.set(palette.edgeActive);
    cUllurai.set(palette.edgeUllurai);
    cIraicchi.set(palette.edgeIraicchi);
    cResonance.set(palette.edgeResonance);
    cLiteral.set(palette.edgeLiteral);
    cMuted.set(palette.edgeMuted);
    cPath.set(palette.edgePath);
    applyLensInternal(lastLens, lastSelectedId, lastPathIds, true);
  };

  const getNodeWorldPosition = (nodeId: string): THREE.Vector3 | null => {
    const n = KNOWLEDGE_GRAPH.nodeMap[nodeId];
    if (!n) return null;
    return new THREE.Vector3(n.position[0], n.position[1], n.position[2]);
  };

  updateLens('literal', null, []);

  const dispose = () => {
    instancedMeshes.forEach((inst) => {
      inst.geometry.dispose();
      (inst.material as THREE.Material).dispose();
    });
    guideGeoms.forEach((g) => g.dispose());
    guideMat.dispose();
    edgeGeom.dispose();
    edgeMat.dispose();
    haloGeom.dispose();
    haloMat.dispose();
  };

  return {
    root,
    instancedMeshes,
    instanceLookup,
    selectionHalo,
    updateLens,
    updateTheme,
    getNodeWorldPosition,
    dispose,
  };
}
