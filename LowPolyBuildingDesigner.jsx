/**
 * LowPolyBuildingDesigner.jsx
 * 
 * A standalone React component for designing low-poly buildings
 * in a charming, stylized aesthetic perfect for games and 3D scenes.
 * 
 * Features:
 * - 9 component types (foundation, wall, roof, window, door, chimney, balcony, pillar, stairs)
 * - Vertex color painting with 12-color palette
 * - Transform controls (position, rotation, scale, stretch XYZ, mirror)
 * - Import/Export (JSON, OBJ, GLTF)
 * - Undo support
 * 
 * Usage:
 *   import LowPolyBuildingDesigner from './LowPolyBuildingDesigner';
 *   
 *   <LowPolyBuildingDesigner
 *     initialDesign={savedParts}
 *     onSave={(parts) => handleSave(parts)}
 *     onCancel={() => setEditorOpen(false)}
 *   />
 * 
 * Dependencies:
 * - React 18+
 * - Three.js r128+
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';

// ============================================================================
// CONSTANTS
// ============================================================================

const PALETTE = [
  // Row 1: Neutrals
  '#FFFFFF', '#F5F5DC', '#D2B48C', '#C0C0C0', '#808080', '#404040',
  // Row 2: Browns & Woods
  '#8B4513', '#A0522D', '#CD853F', '#DEB887', '#D2691E', '#8B0000',
  // Row 3: Nature & Accents
  '#228B22', '#2E8B57', '#4682B4', '#708090', '#B22222', '#FFD700',
];

const COMPONENT_TYPES = [
  // Building Parts
  { type: 'foundation', icon: '▬', label: 'Foundation', category: 'building' },
  { type: 'wall', icon: '█', label: 'Wall', category: 'building' },
  { type: 'roof', icon: '⌂', label: 'Roof', category: 'building' },
  { type: 'window', icon: '▢', label: 'Window', category: 'building' },
  { type: 'door', icon: '▯', label: 'Door', category: 'building' },
  { type: 'chimney', icon: '▮', label: 'Chimney', category: 'building' },
  { type: 'balcony', icon: '╦', label: 'Balcony', category: 'building' },
  { type: 'pillar', icon: '│', label: 'Pillar', category: 'building' },
  { type: 'stairs', icon: '▤', label: 'Stairs', category: 'building' },
  // Basic Shapes
  { type: 'cube', icon: '◼', label: 'Cube', category: 'shapes' },
  { type: 'cylinder', icon: '○', label: 'Cylinder', category: 'shapes' },
  { type: 'cone', icon: '△', label: 'Cone', category: 'shapes' },
  { type: 'sphere', icon: '●', label: 'Sphere', category: 'shapes' },
  { type: 'wedge', icon: '◢', label: 'Wedge', category: 'shapes' },
  { type: 'pyramid', icon: '▲', label: 'Pyramid', category: 'shapes' },
  { type: 'arch', icon: '∩', label: 'Arch', category: 'shapes' },
  { type: 'torus', icon: '◎', label: 'Torus', category: 'shapes' },
  // Decorative
  { type: 'fence', icon: '╫', label: 'Fence', category: 'decor' },
  { type: 'planter', icon: '⌷', label: 'Planter', category: 'decor' },
  { type: 'antenna', icon: '⏉', label: 'Antenna', category: 'decor' },
  { type: 'dome', icon: '◠', label: 'Dome', category: 'decor' },
  { type: 'ramp', icon: '⟋', label: 'Ramp', category: 'decor' },
  { type: 'beam', icon: '═', label: 'Beam', category: 'decor' },
];

const POLYGON_COUNTS = {
  // Building
  foundation: 12, wall: 12, roof: 8,
  window: 12, door: 12, chimney: 12,
  balcony: 16, pillar: 16, stairs: 24,
  // Shapes
  cube: 12, cylinder: 32, cone: 20,
  sphere: 48, wedge: 8, pyramid: 6,
  arch: 36, torus: 64,
  // Decor
  fence: 24, planter: 20, antenna: 12,
  dome: 32, ramp: 8, beam: 12
};

const MAX_PARTS = 50;

// ============================================================================
// STYLES
// ============================================================================

const styles = {
  container: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    background: 'linear-gradient(135deg, #1a2f1a 0%, #0d1a0d 50%, #1a1a0d 100%)',
    color: '#e8f0e8',
    fontFamily: "'Segoe UI', 'Arial', sans-serif",
  },
  header: {
    padding: '12px 20px',
    borderBottom: '1px solid #3a4a3a',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'linear-gradient(180deg, rgba(26,47,26,0.95) 0%, transparent 100%)',
  },
  logo: {
    fontSize: 18,
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #88cc88, #44aa44)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: 2,
  },
  stats: {
    display: 'flex',
    gap: 20,
    color: '#8a9a8a',
    fontSize: 12,
  },
  statValue: {
    color: '#88cc88',
  },
  mainLayout: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  panel: {
    background: 'rgba(26, 47, 26, 0.95)',
    border: '1px solid #3a4a3a',
    borderRadius: 8,
    padding: 12,
    margin: 8,
    backdropFilter: 'blur(10px)',
  },
  panelHeader: {
    fontSize: 10,
    color: '#8a9a8a',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  viewport: {
    flex: 1,
    position: 'relative',
  },
  button: {
    padding: '8px 12px',
    background: '#2a3a2a',
    border: '1px solid #3a4a3a',
    borderRadius: 4,
    color: '#e8f0e8',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 11,
    transition: 'all 0.15s ease',
  },
  buttonPrimary: {
    background: 'linear-gradient(135deg, #44aa44, #228822)',
    borderColor: '#44aa44',
  },
  buttonSuccess: {
    background: 'linear-gradient(135deg, #88cc44, #66aa22)',
    borderColor: '#88cc44',
  },
  partItem: {
    padding: '8px 10px',
    marginBottom: 4,
    background: '#2a3a2a',
    border: '1px solid transparent',
    borderRadius: 4,
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 11,
  },
  partItemSelected: {
    background: 'rgba(68, 170, 68, 0.2)',
    border: '1px solid #44aa44',
    boxShadow: '0 0 10px rgba(68,170,68,0.3)',
  },
  componentBtn: {
    width: '100%',
    marginBottom: 6,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 10,
  },
  colorSwatch: {
    width: 26,
    height: 26,
    borderRadius: 4,
    cursor: 'pointer',
    border: '2px solid transparent',
    transition: 'all 0.15s ease',
  },
  colorSwatchActive: {
    border: '2px solid #ffcc44',
    boxShadow: '0 0 10px #ffcc44',
  },
  transformPanel: {
    padding: '12px 20px',
    borderTop: '1px solid #3a4a3a',
    display: 'flex',
    gap: 20,
    alignItems: 'center',
    flexWrap: 'wrap',
    background: 'rgba(26, 47, 26, 0.8)',
  },
  transformGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  transformLabel: {
    fontSize: 9,
    color: '#8a9a8a',
    letterSpacing: 1,
    minWidth: 50,
  },
  sliderGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 3,
  },
  footer: {
    padding: '12px 20px',
    borderTop: '1px solid #3a4a3a',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(26, 47, 26, 0.9)',
  },
  modal: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
  },
  modalContent: {
    background: '#1a2f1a',
    border: '1px solid #3a4a3a',
    borderRadius: 12,
    padding: 24,
    minWidth: 420,
    maxWidth: 500,
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(68, 170, 68, 0.2)',
  },
};

// ============================================================================
// UTILITIES
// ============================================================================

const generateId = () => Math.random().toString(36).substr(2, 9);

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255
  } : { r: 0.8, g: 0.8, b: 0.8 };
}

function createGeometry(type) {
  let geometry;
  switch (type) {
    // === BUILDING PARTS ===
    case 'foundation':
      geometry = new THREE.BoxGeometry(2, 0.2, 1.5);
      break;
    case 'wall':
      geometry = new THREE.BoxGeometry(1, 1.5, 0.15);
      break;
    case 'roof':
      geometry = new THREE.ConeGeometry(1.2, 0.8, 4);
      geometry.rotateY(Math.PI / 4);
      break;
    case 'window':
      geometry = new THREE.BoxGeometry(0.4, 0.5, 0.1);
      break;
    case 'door':
      geometry = new THREE.BoxGeometry(0.5, 0.9, 0.1);
      break;
    case 'chimney':
      geometry = new THREE.BoxGeometry(0.3, 0.7, 0.3);
      break;
    case 'balcony':
      geometry = new THREE.BoxGeometry(0.8, 0.08, 0.5);
      break;
    case 'pillar':
      geometry = new THREE.CylinderGeometry(0.12, 0.15, 1.5, 6);
      break;
    case 'stairs':
      geometry = new THREE.BoxGeometry(0.6, 0.4, 0.8);
      break;
    
    // === BASIC SHAPES ===
    case 'cube':
      geometry = new THREE.BoxGeometry(1, 1, 1);
      break;
    case 'cylinder':
      geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
      break;
    case 'cone':
      geometry = new THREE.ConeGeometry(0.5, 1, 8);
      break;
    case 'sphere':
      geometry = new THREE.SphereGeometry(0.5, 8, 6);
      break;
    case 'wedge':
      // Create a wedge/ramp shape using ExtrudeGeometry
      const wedgeShape = new THREE.Shape();
      wedgeShape.moveTo(0, 0);
      wedgeShape.lineTo(1, 0);
      wedgeShape.lineTo(1, 1);
      wedgeShape.lineTo(0, 0);
      geometry = new THREE.ExtrudeGeometry(wedgeShape, { depth: 0.8, bevelEnabled: false });
      geometry.center();
      break;
    case 'pyramid':
      geometry = new THREE.ConeGeometry(0.7, 1, 4);
      geometry.rotateY(Math.PI / 4);
      break;
    case 'arch':
      // Half-torus for arch
      geometry = new THREE.TorusGeometry(0.5, 0.15, 6, 12, Math.PI);
      geometry.rotateX(Math.PI / 2);
      break;
    case 'torus':
      geometry = new THREE.TorusGeometry(0.4, 0.15, 6, 12);
      break;
    
    // === DECORATIVE ===
    case 'fence':
      // Simple fence panel
      geometry = new THREE.BoxGeometry(1.2, 0.8, 0.08);
      break;
    case 'planter':
      // Tapered box planter
      geometry = new THREE.CylinderGeometry(0.35, 0.25, 0.4, 6);
      break;
    case 'antenna':
      // Thin tall cylinder
      geometry = new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4);
      break;
    case 'dome':
      // Half sphere
      geometry = new THREE.SphereGeometry(0.5, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      break;
    case 'ramp':
      // Angled platform
      const rampShape = new THREE.Shape();
      rampShape.moveTo(0, 0);
      rampShape.lineTo(1.5, 0);
      rampShape.lineTo(1.5, 0.5);
      rampShape.lineTo(0, 0);
      geometry = new THREE.ExtrudeGeometry(rampShape, { depth: 0.8, bevelEnabled: false });
      geometry.center();
      break;
    case 'beam':
      // Long horizontal beam
      geometry = new THREE.BoxGeometry(2, 0.15, 0.15);
      break;
      
    default:
      geometry = new THREE.BoxGeometry(1, 1, 1);
  }

  const nonIndexed = geometry.toNonIndexed();
  const positionCount = nonIndexed.attributes.position.count;
  const colors = new Float32Array(positionCount * 3);
  
  // Default color based on component type
  const defaultColors = {
    // Building
    foundation: { r: 0.5, g: 0.5, b: 0.5 },
    wall: { r: 0.96, g: 0.96, b: 0.86 },
    roof: { r: 0.55, g: 0.27, b: 0.07 },
    window: { r: 0.4, g: 0.6, b: 0.8 },
    door: { r: 0.55, g: 0.27, b: 0.07 },
    chimney: { r: 0.7, g: 0.33, b: 0.33 },
    balcony: { r: 0.5, g: 0.5, b: 0.5 },
    pillar: { r: 0.9, g: 0.9, b: 0.9 },
    stairs: { r: 0.6, g: 0.6, b: 0.6 },
    // Shapes
    cube: { r: 0.8, g: 0.8, b: 0.8 },
    cylinder: { r: 0.7, g: 0.7, b: 0.75 },
    cone: { r: 0.75, g: 0.7, b: 0.65 },
    sphere: { r: 0.8, g: 0.75, b: 0.7 },
    wedge: { r: 0.65, g: 0.65, b: 0.65 },
    pyramid: { r: 0.85, g: 0.8, b: 0.6 },
    arch: { r: 0.7, g: 0.65, b: 0.6 },
    torus: { r: 0.6, g: 0.6, b: 0.65 },
    // Decor
    fence: { r: 0.45, g: 0.35, b: 0.25 },
    planter: { r: 0.6, g: 0.4, b: 0.3 },
    antenna: { r: 0.4, g: 0.4, b: 0.45 },
    dome: { r: 0.5, g: 0.6, b: 0.7 },
    ramp: { r: 0.55, g: 0.55, b: 0.55 },
    beam: { r: 0.5, g: 0.4, b: 0.3 },
  };
  
  const color = defaultColors[type] || { r: 0.8, g: 0.8, b: 0.8 };
  
  for (let i = 0; i < positionCount * 3; i += 3) {
    colors[i] = color.r;
    colors[i + 1] = color.g;
    colors[i + 2] = color.b;
  }
  nonIndexed.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

// ============================================================================
// EXPORT FUNCTIONS
// ============================================================================

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportToJSON(parts, filename = 'building.json') {
  const data = {
    version: '1.0',
    type: 'lowpoly-building',
    exportedAt: new Date().toISOString(),
    components: parts.map(({ id, ...rest }) => rest)
  };
  downloadFile(JSON.stringify(data, null, 2), filename, 'application/json');
}

function exportToOBJ(meshesRef, parts, filename = 'building.obj') {
  let objContent = '# LowPoly Building Designer Export\n';
  objContent += `# Exported: ${new Date().toISOString()}\n\n`;

  let vertexOffset = 1;

  parts.forEach((part) => {
    const mesh = meshesRef[part.id];
    if (!mesh) return;

    const meshesToProcess = [{ mesh, name: part.name }];
    if (part.mirrored && meshesRef[part.id + '_mirror']) {
      meshesToProcess.push({ mesh: meshesRef[part.id + '_mirror'], name: part.name + '_Mirror' });
    }

    meshesToProcess.forEach(({ mesh: currentMesh, name }) => {
      objContent += `o ${name.replace(/\s+/g, '_')}\n`;

      const geometry = currentMesh.geometry;
      const positions = geometry.attributes.position;
      const colors = geometry.attributes.color;
      const normals = geometry.attributes.normal;

      currentMesh.updateMatrixWorld();
      const matrix = currentMesh.matrixWorld;

      for (let i = 0; i < positions.count; i++) {
        const vertex = new THREE.Vector3(
          positions.getX(i), positions.getY(i), positions.getZ(i)
        ).applyMatrix4(matrix);
        const r = colors.getX(i), g = colors.getY(i), b = colors.getZ(i);
        objContent += `v ${vertex.x.toFixed(6)} ${vertex.y.toFixed(6)} ${vertex.z.toFixed(6)} ${r.toFixed(4)} ${g.toFixed(4)} ${b.toFixed(4)}\n`;
      }

      for (let i = 0; i < normals.count; i++) {
        const normal = new THREE.Vector3(
          normals.getX(i), normals.getY(i), normals.getZ(i)
        ).transformDirection(matrix);
        objContent += `vn ${normal.x.toFixed(6)} ${normal.y.toFixed(6)} ${normal.z.toFixed(6)}\n`;
      }

      for (let i = 0; i < positions.count; i += 3) {
        const v1 = vertexOffset + i, v2 = vertexOffset + i + 1, v3 = vertexOffset + i + 2;
        objContent += `f ${v1}//${v1} ${v2}//${v2} ${v3}//${v3}\n`;
      }

      vertexOffset += positions.count;
      objContent += '\n';
    });
  });

  downloadFile(objContent, filename, 'text/plain');
}

function exportToGLTF(meshesRef, parts, filename = 'building.gltf') {
  const gltf = {
    asset: { version: "2.0", generator: "LowPoly Building Designer" },
    scene: 0,
    scenes: [{ nodes: [] }],
    nodes: [],
    meshes: [],
    accessors: [],
    bufferViews: [],
    buffers: []
  };

  const allBufferData = [];
  let byteOffset = 0, nodeIndex = 0, meshIndex = 0, accessorIndex = 0, bufferViewIndex = 0;

  parts.forEach((part) => {
    const mesh = meshesRef[part.id];
    if (!mesh) return;

    const meshesToProcess = [{ mesh, name: part.name }];
    if (part.mirrored && meshesRef[part.id + '_mirror']) {
      meshesToProcess.push({ mesh: meshesRef[part.id + '_mirror'], name: part.name + '_Mirror' });
    }

    meshesToProcess.forEach(({ mesh: currentMesh, name }) => {
      currentMesh.updateMatrixWorld();
      const geometry = currentMesh.geometry;
      const positions = geometry.attributes.position;
      const colors = geometry.attributes.color;
      const normals = geometry.attributes.normal;

      const transformedPositions = new Float32Array(positions.count * 3);
      const transformedNormals = new Float32Array(normals.count * 3);

      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

      for (let i = 0; i < positions.count; i++) {
        const vertex = new THREE.Vector3(positions.getX(i), positions.getY(i), positions.getZ(i));
        vertex.applyMatrix4(currentMesh.matrixWorld);
        transformedPositions[i * 3] = vertex.x;
        transformedPositions[i * 3 + 1] = vertex.y;
        transformedPositions[i * 3 + 2] = vertex.z;

        minX = Math.min(minX, vertex.x); minY = Math.min(minY, vertex.y); minZ = Math.min(minZ, vertex.z);
        maxX = Math.max(maxX, vertex.x); maxY = Math.max(maxY, vertex.y); maxZ = Math.max(maxZ, vertex.z);

        const normal = new THREE.Vector3(normals.getX(i), normals.getY(i), normals.getZ(i));
        normal.transformDirection(currentMesh.matrixWorld);
        transformedNormals[i * 3] = normal.x;
        transformedNormals[i * 3 + 1] = normal.y;
        transformedNormals[i * 3 + 2] = normal.z;
      }

      // Position
      allBufferData.push(new Uint8Array(transformedPositions.buffer.slice(0)));
      gltf.bufferViews.push({ buffer: 0, byteOffset, byteLength: transformedPositions.byteLength, target: 34962 });
      gltf.accessors.push({ bufferView: bufferViewIndex++, componentType: 5126, count: positions.count, type: "VEC3", min: [minX, minY, minZ], max: [maxX, maxY, maxZ] });
      const posAccessor = accessorIndex++;
      byteOffset += transformedPositions.byteLength;

      // Normal
      allBufferData.push(new Uint8Array(transformedNormals.buffer.slice(0)));
      gltf.bufferViews.push({ buffer: 0, byteOffset, byteLength: transformedNormals.byteLength, target: 34962 });
      gltf.accessors.push({ bufferView: bufferViewIndex++, componentType: 5126, count: normals.count, type: "VEC3" });
      const normAccessor = accessorIndex++;
      byteOffset += transformedNormals.byteLength;

      // Color
      allBufferData.push(new Uint8Array(colors.array.buffer.slice(0)));
      gltf.bufferViews.push({ buffer: 0, byteOffset, byteLength: colors.array.byteLength, target: 34962 });
      gltf.accessors.push({ bufferView: bufferViewIndex++, componentType: 5126, count: colors.count, type: "VEC3" });
      const colorAccessor = accessorIndex++;
      byteOffset += colors.array.byteLength;

      gltf.meshes.push({
        name,
        primitives: [{ attributes: { POSITION: posAccessor, NORMAL: normAccessor, COLOR_0: colorAccessor }, mode: 4 }]
      });
      gltf.nodes.push({ name, mesh: meshIndex++ });
      gltf.scenes[0].nodes.push(nodeIndex++);
    });
  });

  const totalLength = allBufferData.reduce((sum, arr) => sum + arr.length, 0);
  const combinedBuffer = new Uint8Array(totalLength);
  let offset = 0;
  allBufferData.forEach(arr => { combinedBuffer.set(arr, offset); offset += arr.length; });

  const base64Buffer = btoa(String.fromCharCode.apply(null, combinedBuffer));
  gltf.buffers.push({ uri: "data:application/octet-stream;base64," + base64Buffer, byteLength: totalLength });

  downloadFile(JSON.stringify(gltf, null, 2), filename, 'model/gltf+json');
}

function importFromJSON(jsonString) {
  const data = JSON.parse(jsonString);
  if (data.type !== 'lowpoly-building' || !Array.isArray(data.components)) {
    throw new Error('Invalid file format');
  }
  return data.components.map(comp => ({
    id: generateId(),
    type: comp.type || 'wall',
    name: comp.name || 'Part',
    position: comp.position || [0, 0, 0],
    rotation: comp.rotation || [0, 0, 0],
    scale: comp.scale ?? 1,
    scaleXYZ: comp.scaleXYZ || [1, 1, 1],
    mirrored: comp.mirrored || false,
    visible: comp.visible !== false,
    vertexColors: comp.vertexColors || null
  }));
}

// ============================================================================
// CUSTOM HOOK: useBuildingDesigner
// ============================================================================

function useBuildingDesigner(initialParts = []) {
  const [parts, setParts] = useState(initialParts);
  const [selectedId, setSelectedId] = useState(null);
  const [activeColor, setActiveColor] = useState('#F5F5DC');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const meshesRef = useRef({});

  const selectedPart = useMemo(() => parts.find(p => p.id === selectedId), [parts, selectedId]);

  const polygonCount = useMemo(() => {
    return parts.reduce((acc, part) => {
      const base = POLYGON_COUNTS[part.type] || 12;
      return acc + base * (part.mirrored ? 2 : 1);
    }, 0);
  }, [parts]);

  const addPart = useCallback((type) => {
    if (parts.length >= MAX_PARTS) return null;
    const newPart = {
      id: generateId(),
      type,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${parts.filter(p => p.type === type).length + 1}`,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: 1,
      scaleXYZ: [1, 1, 1],
      mirrored: false,
      visible: true,
      vertexColors: null
    };
    setParts(prev => [...prev, newPart]);
    setSelectedId(newPart.id);
    setHistory(prev => [...prev.slice(0, historyIndex + 1), { type: 'add', part: newPart }]);
    setHistoryIndex(prev => prev + 1);
    return newPart;
  }, [parts, historyIndex]);

  const updatePart = useCallback((id, updates) => {
    setParts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deletePart = useCallback((id) => {
    const part = parts.find(p => p.id === id);
    if (!part) return;
    setParts(prev => prev.filter(p => p.id !== id));
    if (selectedId === id) setSelectedId(null);
    setHistory(prev => [...prev.slice(0, historyIndex + 1), { type: 'delete', part }]);
    setHistoryIndex(prev => prev + 1);
  }, [parts, selectedId, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex < 0) return;
    const action = history[historyIndex];
    if (action.type === 'add') {
      setParts(prev => prev.filter(p => p.id !== action.part.id));
    } else if (action.type === 'delete') {
      setParts(prev => [...prev, action.part]);
    }
    setHistoryIndex(prev => prev - 1);
  }, [history, historyIndex]);

  const clearAll = useCallback(() => {
    setParts([]);
    setSelectedId(null);
    setHistory([]);
    setHistoryIndex(-1);
    Object.values(meshesRef.current).forEach(mesh => {
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) mesh.material.dispose();
    });
    meshesRef.current = {};
  }, []);

  const loadParts = useCallback((newParts) => {
    Object.values(meshesRef.current).forEach(mesh => {
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) mesh.material.dispose();
    });
    meshesRef.current = {};
    setParts(newParts);
    setSelectedId(null);
    setHistory([]);
    setHistoryIndex(-1);
  }, []);

  return {
    parts, selectedId, selectedPart, activeColor, polygonCount,
    canUndo: historyIndex >= 0, meshesRef,
    addPart, updatePart, deletePart, setSelectedId, setActiveColor,
    undo, clearAll, loadParts
  };
}

// ============================================================================
// SCENE COMPONENT
// ============================================================================

function Scene({ parts, selectedId, onSelect, activeColor, onColorApplied, meshesRef }) {
  const mountRef = useRef();
  const sceneRef = useRef();
  const cameraRef = useRef();
  const rendererRef = useRef();
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());

  useEffect(() => {
    const mount = mountRef.current;
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(5, 4, 5);
    camera.lookAt(0, 0.5, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting - warm sunlight for buildings
    scene.add(new THREE.AmbientLight(0x606050, 0.5));
    const sunLight = new THREE.DirectionalLight(0xfffaf0, 1.0);
    sunLight.position.set(5, 10, 5);
    scene.add(sunLight);
    const fillLight = new THREE.DirectionalLight(0x8888ff, 0.2);
    fillLight.position.set(-5, -5, -5);
    scene.add(fillLight);

    // Ground grid
    const grid = new THREE.GridHelper(12, 24, 0x3a4a3a, 0x2a3a2a);
    grid.position.y = -0.01;
    scene.add(grid);

    // Ground plane
    const groundGeometry = new THREE.PlaneGeometry(12, 12);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x3a5a3a, side: THREE.DoubleSide });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    scene.add(ground);

    // Orbit controls
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    let spherical = { radius: 8, theta: Math.PI / 4, phi: Math.PI / 3 };
    let target = new THREE.Vector3(0, 0.5, 0);

    const updateCamera = () => {
      camera.position.x = target.x + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
      camera.position.y = target.y + spherical.radius * Math.cos(spherical.phi);
      camera.position.z = target.z + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      camera.lookAt(target);
    };
    updateCamera();

    const onMouseDown = (e) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      spherical.theta -= (e.clientX - prevMouse.x) * 0.01;
      spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi + (e.clientY - prevMouse.y) * 0.01));
      updateCamera();
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => { isDragging = false; };
    const onWheel = (e) => {
      spherical.radius = Math.max(3, Math.min(20, spherical.radius + e.deltaY * 0.01));
      updateCamera();
    };

    mount.addEventListener('mousedown', onMouseDown);
    mount.addEventListener('mousemove', onMouseMove);
    mount.addEventListener('mouseup', onMouseUp);
    mount.addEventListener('wheel', onWheel);
    mount.addEventListener('contextmenu', e => e.preventDefault());

    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      mount.removeEventListener('mousedown', onMouseDown);
      mount.removeEventListener('mousemove', onMouseMove);
      mount.removeEventListener('mouseup', onMouseUp);
      mount.removeEventListener('wheel', onWheel);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  // Update meshes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Remove old meshes
    Object.keys(meshesRef.current).forEach(id => {
      const baseId = id.replace('_mirror', '');
      const part = parts.find(p => p.id === baseId);
      if (!part || (id.endsWith('_mirror') && !part.mirrored)) {
        scene.remove(meshesRef.current[id]);
        if (meshesRef.current[id].geometry) meshesRef.current[id].geometry.dispose();
        if (meshesRef.current[id].material) meshesRef.current[id].material.dispose();
        delete meshesRef.current[id];
      }
    });

    // Add/update meshes
    parts.forEach(part => {
      let mesh = meshesRef.current[part.id];
      if (!mesh) {
        const geometry = createGeometry(part.type);
        const material = new THREE.MeshLambertMaterial({
          vertexColors: true, flatShading: true, side: THREE.DoubleSide
        });
        mesh = new THREE.Mesh(geometry, material);
        mesh.userData.partId = part.id;
        scene.add(mesh);
        meshesRef.current[part.id] = mesh;
      }

      mesh.position.set(...part.position);
      mesh.rotation.set(
        part.rotation[0] * Math.PI / 180,
        part.rotation[1] * Math.PI / 180,
        part.rotation[2] * Math.PI / 180
      );
      const sxyz = part.scaleXYZ || [1, 1, 1];
      mesh.scale.set(part.scale * sxyz[0], part.scale * sxyz[1], part.scale * sxyz[2]);

      if (part.vertexColors && mesh.geometry.attributes.color) {
        const colors = mesh.geometry.attributes.color;
        for (let i = 0; i < part.vertexColors.length; i++) {
          colors.array[i] = part.vertexColors[i];
        }
        colors.needsUpdate = true;
      }

      mesh.material.emissive = new THREE.Color(part.id === selectedId ? 0x223322 : 0x000000);

      // Mirror
      if (part.mirrored) {
        let mirrorMesh = meshesRef.current[part.id + '_mirror'];
        if (!mirrorMesh) {
          const geometry = createGeometry(part.type);
          const material = new THREE.MeshLambertMaterial({
            vertexColors: true, flatShading: true, side: THREE.DoubleSide
          });
          mirrorMesh = new THREE.Mesh(geometry, material);
          mirrorMesh.userData.isMirror = true;
          mirrorMesh.userData.partId = part.id;
          scene.add(mirrorMesh);
          meshesRef.current[part.id + '_mirror'] = mirrorMesh;
        }
        if (part.vertexColors && mirrorMesh.geometry.attributes.color) {
          const colors = mirrorMesh.geometry.attributes.color;
          for (let i = 0; i < part.vertexColors.length; i++) {
            colors.array[i] = part.vertexColors[i];
          }
          colors.needsUpdate = true;
        }
        mirrorMesh.position.set(-part.position[0], part.position[1], part.position[2]);
        mirrorMesh.rotation.set(
          part.rotation[0] * Math.PI / 180,
          -part.rotation[1] * Math.PI / 180,
          part.rotation[2] * Math.PI / 180
        );
        mirrorMesh.scale.set(part.scale * sxyz[0], part.scale * sxyz[1], part.scale * sxyz[2]);
        mirrorMesh.material.emissive = mesh.material.emissive;
      }
    });
  }, [parts, selectedId]);

  // Click handling
  useEffect(() => {
    const mount = mountRef.current;
    const handleClick = (e) => {
      if (e.button !== 0) return;
      const rect = mount.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
      const meshes = Object.values(meshesRef.current).filter(m => !m.userData.isMirror);
      const intersects = raycasterRef.current.intersectObjects(meshes);
      if (intersects.length > 0) {
        const hit = intersects[0];
        const partId = hit.object.userData.partId;
        if (partId !== selectedId) {
          onSelect(partId);
        } else if (activeColor && hit.faceIndex !== undefined) {
          const colors = hit.object.geometry.attributes.color;
          const rgb = hexToRgb(activeColor);
          const startVertex = hit.faceIndex * 3;
          for (let i = 0; i < 3; i++) {
            colors.setXYZ(startVertex + i, rgb.r, rgb.g, rgb.b);
          }
          colors.needsUpdate = true;
          onColorApplied(partId, Array.from(colors.array));
        }
      } else {
        onSelect(null);
      }
    };
    mount.addEventListener('click', handleClick);
    return () => mount.removeEventListener('click', handleClick);
  }, [selectedId, activeColor, onSelect, onColorApplied]);

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />;
}

// ============================================================================
// EXPORT/IMPORT MODAL
// ============================================================================

function ExportImportModal({ isOpen, onClose, onExport, onImport, partsCount }) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  if (!isOpen) return null;

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file) => {
    if (!file.name.endsWith('.json')) {
      alert('Please select a .json file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        onImport(event.target.result);
        onClose();
      } catch (err) {
        alert('Failed to import: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <span style={{ fontSize: 14, fontWeight: 'bold', color: '#88cc88', letterSpacing: 2 }}>
            📁 IMPORT / EXPORT
          </span>
          <button onClick={onClose} style={{ ...styles.button, padding: '4px 8px' }}>×</button>
        </div>

        {/* Import */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, color: '#8a9a8a', marginBottom: 10, letterSpacing: 1 }}>IMPORT DESIGN</div>
          <div
            style={{
              border: `2px dashed ${dragOver ? '#88cc88' : '#3a4a3a'}`,
              borderRadius: 8,
              padding: 24,
              textAlign: 'center',
              cursor: 'pointer',
              background: dragOver ? 'rgba(136,204,136,0.05)' : 'transparent',
            }}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>📂</div>
            <div style={{ fontSize: 11, color: '#8a9a8a' }}>Click or drag & drop</div>
            <div style={{ fontSize: 9, color: '#5a6a5a' }}>.json files</div>
          </div>
          <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleFileSelect} />
        </div>

        {/* Export */}
        <div>
          <div style={{ fontSize: 10, color: '#8a9a8a', marginBottom: 10, letterSpacing: 1 }}>
            EXPORT DESIGN ({partsCount} parts)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {[
              { format: 'json', icon: '📄', label: '.JSON', desc: 'Re-importable' },
              { format: 'obj', icon: '🎲', label: '.OBJ', desc: 'Wavefront 3D' },
              { format: 'gltf', icon: '🌐', label: '.GLTF', desc: 'Web-ready' },
            ].map(({ format, icon, label, desc }) => (
              <div
                key={format}
                onClick={() => { onExport(format); onClose(); }}
                style={{
                  ...styles.panel,
                  margin: 0,
                  cursor: partsCount === 0 && format !== 'json' ? 'not-allowed' : 'pointer',
                  opacity: partsCount === 0 && format !== 'json' ? 0.5 : 1,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 24 }}>{icon}</div>
                <div style={{ fontSize: 11, fontWeight: 'bold', marginTop: 6 }}>{label}</div>
                <div style={{ fontSize: 9, color: '#5a6a5a' }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function LowPolyBuildingDesigner({
  initialDesign = null,
  onSave = null,
  onCancel = null,
  onChange = null,
  title = 'BUILDING DESIGNER',
  showHeader = true,
  showFooter = true,
}) {
  const designer = useBuildingDesigner(initialDesign || []);
  const {
    parts, selectedId, selectedPart, activeColor, polygonCount,
    canUndo, meshesRef,
    addPart, updatePart, deletePart, setSelectedId, setActiveColor,
    undo, clearAll, loadParts
  } = designer;

  const [modalOpen, setModalOpen] = useState(false);

  // Notify parent of changes
  useEffect(() => {
    if (onChange) onChange(parts);
  }, [parts, onChange]);

  const handleColorApplied = useCallback((partId, colors) => {
    updatePart(partId, { vertexColors: colors });
  }, [updatePart]);

  const handleExport = useCallback((format) => {
    const timestamp = new Date().toISOString().slice(0, 10);
    switch (format) {
      case 'json': exportToJSON(parts, `building_${timestamp}.json`); break;
      case 'obj': exportToOBJ(meshesRef.current, parts, `building_${timestamp}.obj`); break;
      case 'gltf': exportToGLTF(meshesRef.current, parts, `building_${timestamp}.gltf`); break;
    }
  }, [parts]);

  const handleImport = useCallback((jsonString) => {
    const newParts = importFromJSON(jsonString);
    loadParts(newParts);
  }, [loadParts]);

  const axisColors = ['#cc6666', '#66cc66', '#6666cc'];

  return (
    <div style={styles.container}>
      {/* Header */}
      {showHeader && (
        <div style={styles.header}>
          <div style={styles.logo}>{title}</div>
          <div style={styles.stats}>
            <span>PARTS <span style={styles.statValue}>{parts.length}/{MAX_PARTS}</span></span>
            <span>POLYGONS <span style={styles.statValue}>{polygonCount}</span></span>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div style={styles.mainLayout}>
        {/* Left Panel - Parts List */}
        <div style={{ ...styles.panel, width: 180, overflowY: 'auto' }}>
          <div style={styles.panelHeader}>Building Parts</div>
          {parts.length === 0 ? (
            <div style={{ color: '#5a6a5a', fontSize: 11, textAlign: 'center', padding: 20 }}>
              Add components →
            </div>
          ) : (
            parts.map(part => (
              <div
                key={part.id}
                onClick={() => setSelectedId(part.id)}
                style={{
                  ...styles.partItem,
                  ...(selectedId === part.id ? styles.partItemSelected : {})
                }}
              >
                <span>{COMPONENT_TYPES.find(c => c.type === part.type)?.icon} {part.name}</span>
                <span
                  onClick={(e) => { e.stopPropagation(); deletePart(part.id); }}
                  style={{ color: '#cc6666', cursor: 'pointer' }}
                >×</span>
              </div>
            ))
          )}
        </div>

        {/* Center - Viewport */}
        <div style={styles.viewport}>
          <Scene
            parts={parts}
            selectedId={selectedId}
            onSelect={setSelectedId}
            activeColor={activeColor}
            onColorApplied={handleColorApplied}
            meshesRef={meshesRef}
          />

          {/* Empty state */}
          {parts.length === 0 && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none'
            }}>
              <div style={{ fontSize: 48, opacity: 0.2 }}>🏠</div>
              <div style={{ fontSize: 12, color: '#5a6a5a', letterSpacing: 2 }}>
                ADD COMPONENTS TO BUILD
              </div>
            </div>
          )}

          {/* Color Palette */}
          <div style={{ ...styles.panel, position: 'absolute', bottom: 20, left: 20, margin: 0 }}>
            <div style={styles.panelHeader}>Paint Colors</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4, marginBottom: 12 }}>
              {PALETTE.map(color => (
                <div
                  key={color}
                  onClick={() => setActiveColor(color)}
                  style={{
                    ...styles.colorSwatch,
                    background: color,
                    ...(activeColor === color ? styles.colorSwatchActive : {})
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button style={{ ...styles.button, opacity: canUndo ? 1 : 0.4 }} onClick={undo}>Undo</button>
              <button style={styles.button} onClick={clearAll}>Clear</button>
              <button style={{ ...styles.button, ...styles.buttonPrimary }} onClick={() => setModalOpen(true)}>File</button>
            </div>
          </div>

          {/* Instructions */}
          <div style={{ ...styles.panel, position: 'absolute', top: 20, right: 20, margin: 0, fontSize: 10 }}>
            <div style={{ color: '#88cc88', marginBottom: 6 }}>CONTROLS</div>
            <div style={{ color: '#8a9a8a' }}>
              <div>› Drag to orbit</div>
              <div>› Scroll to zoom</div>
              <div>› Click to select</div>
              <div>› Click face to paint</div>
            </div>
          </div>
        </div>

        {/* Right Panel - Components */}
        <div style={{ ...styles.panel, width: 150, overflowY: 'auto' }}>
          <div style={styles.panelHeader}>Components</div>
          
          {/* Building Parts */}
          <div style={{ fontSize: 9, color: '#6a8a6a', marginBottom: 4, marginTop: 8 }}>BUILDING</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 8 }}>
            {COMPONENT_TYPES.filter(c => c.category === 'building').map(comp => (
              <button
                key={comp.type}
                onClick={() => addPart(comp.type)}
                disabled={parts.length >= MAX_PARTS}
                title={comp.label}
                style={{
                  ...styles.button,
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: parts.length >= MAX_PARTS ? 0.4 : 1
                }}
              >
                <span style={{ fontSize: 14 }}>{comp.icon}</span>
                <span style={{ fontSize: 7, marginTop: 2 }}>{comp.label}</span>
              </button>
            ))}
          </div>
          
          {/* Basic Shapes */}
          <div style={{ fontSize: 9, color: '#6a8a6a', marginBottom: 4 }}>SHAPES</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 8 }}>
            {COMPONENT_TYPES.filter(c => c.category === 'shapes').map(comp => (
              <button
                key={comp.type}
                onClick={() => addPart(comp.type)}
                disabled={parts.length >= MAX_PARTS}
                title={comp.label}
                style={{
                  ...styles.button,
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: parts.length >= MAX_PARTS ? 0.4 : 1
                }}
              >
                <span style={{ fontSize: 14 }}>{comp.icon}</span>
                <span style={{ fontSize: 7, marginTop: 2 }}>{comp.label}</span>
              </button>
            ))}
          </div>
          
          {/* Decorative */}
          <div style={{ fontSize: 9, color: '#6a8a6a', marginBottom: 4 }}>DECOR</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
            {COMPONENT_TYPES.filter(c => c.category === 'decor').map(comp => (
              <button
                key={comp.type}
                onClick={() => addPart(comp.type)}
                disabled={parts.length >= MAX_PARTS}
                title={comp.label}
                style={{
                  ...styles.button,
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: parts.length >= MAX_PARTS ? 0.4 : 1
                }}
              >
                <span style={{ fontSize: 14 }}>{comp.icon}</span>
                <span style={{ fontSize: 7, marginTop: 2 }}>{comp.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transform Panel */}
      {selectedPart && (
        <div style={styles.transformPanel}>
          {/* Position */}
          <div style={styles.transformGroup}>
            <span style={styles.transformLabel}>POSITION</span>
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis} style={styles.sliderGroup}>
                <span style={{ color: axisColors[i], fontSize: 10, width: 10 }}>{axis}</span>
                <input
                  type="range" min="-5" max="5" step="0.1"
                  value={selectedPart.position[i]}
                  onChange={(e) => {
                    const newPos = [...selectedPart.position];
                    newPos[i] = parseFloat(e.target.value);
                    updatePart(selectedId, { position: newPos });
                  }}
                  style={{ width: 55 }}
                />
                <span style={{ fontSize: 9, width: 28, color: '#8a9a8a' }}>{selectedPart.position[i].toFixed(1)}</span>
              </div>
            ))}
          </div>

          {/* Rotation */}
          <div style={styles.transformGroup}>
            <span style={styles.transformLabel}>ROTATION</span>
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis} style={styles.sliderGroup}>
                <span style={{ color: axisColors[i], fontSize: 10, width: 10 }}>{axis}</span>
                <input
                  type="range" min="0" max="360" step="5"
                  value={selectedPart.rotation[i]}
                  onChange={(e) => {
                    const newRot = [...selectedPart.rotation];
                    newRot[i] = parseFloat(e.target.value);
                    updatePart(selectedId, { rotation: newRot });
                  }}
                  style={{ width: 55 }}
                />
                <span style={{ fontSize: 9, width: 28, color: '#8a9a8a' }}>{selectedPart.rotation[i]}°</span>
              </div>
            ))}
          </div>

          {/* Scale */}
          <div style={styles.transformGroup}>
            <span style={styles.transformLabel}>SCALE</span>
            <span style={{ color: '#88cc88', fontSize: 10 }}>⊕</span>
            <input
              type="range" min="0.2" max="3" step="0.1"
              value={selectedPart.scale}
              onChange={(e) => updatePart(selectedId, { scale: parseFloat(e.target.value) })}
              style={{ width: 55 }}
            />
            <span style={{ fontSize: 9, width: 28, color: '#8a9a8a' }}>{selectedPart.scale.toFixed(1)}×</span>
          </div>

          {/* Stretch */}
          <div style={styles.transformGroup}>
            <span style={styles.transformLabel}>STRETCH</span>
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis} style={styles.sliderGroup}>
                <span style={{ color: axisColors[i], fontSize: 10, width: 10 }}>{axis}</span>
                <input
                  type="range" min="0.2" max="3" step="0.1"
                  value={selectedPart.scaleXYZ?.[i] ?? 1}
                  onChange={(e) => {
                    const newScaleXYZ = [...(selectedPart.scaleXYZ || [1, 1, 1])];
                    newScaleXYZ[i] = parseFloat(e.target.value);
                    updatePart(selectedId, { scaleXYZ: newScaleXYZ });
                  }}
                  style={{ width: 45 }}
                />
              </div>
            ))}
          </div>

          {/* Mirror */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={selectedPart.mirrored}
              onChange={(e) => updatePart(selectedId, { mirrored: e.target.checked })}
            />
            <span style={{ fontSize: 9, letterSpacing: 1 }}>MIRROR X</span>
          </label>
        </div>
      )}

      {/* Footer */}
      {showFooter && (onSave || onCancel) && (
        <div style={styles.footer}>
          <div style={{ fontSize: 10, color: '#5a6a5a' }}>
            {parts.length} parts · {polygonCount} polygons
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            {onCancel && (
              <button style={{ ...styles.button, padding: '10px 24px' }} onClick={onCancel}>
                Cancel
              </button>
            )}
            {onSave && (
              <button
                style={{ ...styles.button, ...styles.buttonSuccess, padding: '10px 28px', fontWeight: 'bold' }}
                onClick={() => onSave(parts)}
              >
                ✓ Save
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal */}
      <ExportImportModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onExport={handleExport}
        onImport={handleImport}
        partsCount={parts.length}
      />
    </div>
  );
}

// Also export the hook and utilities for advanced usage
export { useBuildingDesigner, createGeometry, exportToJSON, exportToOBJ, exportToGLTF, importFromJSON };
