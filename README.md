# 🏗️ LowPolyBuildingDesigner

A React component for designing low-poly 3D buildings with an intuitive visual editor. Create charming, stylized buildings perfect for games, visualizations, and creative projects.

![License](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/React-18%2B-blue)
![Three.js](https://img.shields.io/badge/Three.js-r128%2B-orange)

<p align="center">
  <img src="https://img.shields.io/badge/Components-24-brightgreen" alt="24 Components" />
  <img src="https://img.shields.io/badge/Export-JSON%20%7C%20OBJ%20%7C%20GLTF-blue" alt="Export Formats" />
  <img src="https://img.shields.io/badge/Vertex%20Colors-18%20Colors-purple" alt="18 Colors" />
</p>

---

## ✨ Features

- **24 Building Components** organized in 3 categories:
  - 🏠 **Building** — Foundation, Wall, Roof, Window, Door, Chimney, Balcony, Pillar, Stairs
  - 🔷 **Shapes** — Cube, Cylinder, Cone, Sphere, Wedge, Pyramid, Arch, Torus
  - ✨ **Decor** — Fence, Planter, Antenna, Dome, Ramp, Beam

- **Full Transform Controls**
  - Position (X, Y, Z)
  - Rotation (X, Y, Z)
  - Uniform Scale
  - Per-axis Stretch
  - X-Axis Mirroring

- **Vertex Color Painting**
  - 18-color palette (neutrals, woods, accents)
  - Per-face painting
  - Real-time preview

- **Import/Export**
  - `.JSON` — Re-importable design files
  - `.OBJ` — Wavefront 3D with vertex colors
  - `.GLTF` — Web-ready format for Three.js/React Three Fiber

- **Editor Features**
  - Undo support
  - Up to 50 parts per design
  - Orbit camera controls
  - Real-time polygon counter

---

## 🚀 Quick Preview

Want to try it immediately? Open `demo.html` in your browser — no installation required!

```bash
# Clone the repo
git clone https://github.com/MushroomFleet/LowPolyBuildings-JSX.git

# Open the demo
open demo.html
# or on Windows:
start demo.html
```

The demo is a fully standalone HTML file with embedded React, Three.js, and the complete component.

---

## 📦 Installation

### Prerequisites

- React 18.0.0+
- Three.js r128+

### Install Dependencies

```bash
npm install three
# or
yarn add three
```

### Add the Component

Copy `LowPolyBuildingDesigner.jsx` to your project:

```bash
cp LowPolyBuildingDesigner.jsx ./src/components/
```

---

## 🔧 Basic Usage

```jsx
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function App() {
  const handleSave = (parts) => {
    console.log('Building saved:', parts);
    // Save to database, localStorage, etc.
  };

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <LowPolyBuildingDesigner 
        onSave={handleSave}
        title="MY BUILDING EDITOR"
      />
    </div>
  );
}
```

### With Initial Design

```jsx
<LowPolyBuildingDesigner 
  initialDesign={savedBuildingParts}
  onSave={(parts) => saveToDatabase(parts)}
  onCancel={() => closeEditor()}
/>
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialDesign` | `Array` | `null` | Array of part objects to load |
| `onSave` | `Function` | `null` | Callback with parts array when saved |
| `onCancel` | `Function` | `null` | Callback when cancelled |
| `onChange` | `Function` | `null` | Callback on every change |
| `title` | `String` | `'BUILDING DESIGNER'` | Header title |
| `showHeader` | `Boolean` | `true` | Show/hide header |
| `showFooter` | `Boolean` | `true` | Show/hide footer |

---

## 🎮 Controls

| Action | Control |
|--------|---------|
| Orbit Camera | Click + Drag |
| Zoom | Mouse Wheel / Scroll |
| Select Part | Click on mesh |
| Paint Face | Click face (when part selected) |
| Delete Part | Click ✕ in parts list |

---

## 📁 Export Formats

### JSON (Re-importable)
```json
{
  "version": "1.0",
  "type": "lowpoly-building",
  "components": [
    {
      "type": "wall",
      "name": "Wall 1",
      "position": [0, 0.75, 0],
      "rotation": [0, 0, 0],
      "scale": 1,
      "scaleXYZ": [1, 1, 1],
      "mirrored": false,
      "vertexColors": [...]
    }
  ]
}
```

### OBJ (3D Software)
Standard Wavefront OBJ with vertex colors. Compatible with Blender, Maya, etc.

### GLTF (Web/Games)
Web-optimized format with embedded geometry and vertex colors. Perfect for:
- React Three Fiber
- Three.js scenes
- Babylon.js
- PlayCanvas
- Unity WebGL

---

## 📖 Integration Guide

For comprehensive integration instructions including:

- Pre-integration codebase assessment
- Dependency setup
- State management (Redux, Zustand, Context)
- TypeScript support
- Next.js SSR configuration
- Troubleshooting

**📄 See: [building-integration.md](./building-integration.md)**

---

## 🎨 Component Palette

### 🏠 Building (9)
| Icon | Type | Description |
|------|------|-------------|
| ▬ | Foundation | Wide flat base platform |
| █ | Wall | Rectangular wall section |
| ⌂ | Roof | Peaked pyramid roof |
| ▢ | Window | Recessed window frame |
| ▯ | Door | Rectangular door panel |
| ▮ | Chimney | Tall narrow stack |
| ╦ | Balcony | Protruding platform |
| │ | Pillar | Cylindrical column |
| ▤ | Stairs | Step block |

### 🔷 Shapes (8)
| Icon | Type | Description |
|------|------|-------------|
| ◼ | Cube | Basic box |
| ○ | Cylinder | Round column |
| △ | Cone | Pointed cylinder |
| ● | Sphere | Low-poly ball |
| ◢ | Wedge | Triangular prism |
| ▲ | Pyramid | 4-sided point |
| ∩ | Arch | Half-torus gateway |
| ◎ | Torus | Ring/donut shape |

### ✨ Decor (6)
| Icon | Type | Description |
|------|------|-------------|
| ╫ | Fence | Flat panel |
| ⌷ | Planter | Tapered pot |
| ⏉ | Antenna | Thin tall rod |
| ◠ | Dome | Half-sphere |
| ⟋ | Ramp | Angled slope |
| ═ | Beam | Horizontal bar |

---

## 🛠️ Advanced Usage

### Extract the Hook

```jsx
import { useBuildingDesigner } from './components/LowPolyBuildingDesigner';

function CustomUI() {
  const { parts, addPart, updatePart, deletePart } = useBuildingDesigner([]);
  
  // Build your own UI with the designer logic
}
```

### Direct Geometry Access

```jsx
import { createGeometry } from './components/LowPolyBuildingDesigner';

// Create standalone Three.js geometry
const wallGeometry = createGeometry('wall');
```

### Programmatic Export

```jsx
import { exportToGLTF, exportToOBJ, exportToJSON } from './components/LowPolyBuildingDesigner';

// Export building data
exportToGLTF(meshesRef, parts, 'my-building.gltf');
```

---

## 📂 Repository Structure

```
LowPolyBuildings-JSX/
├── LowPolyBuildingDesigner.jsx    # Main React component
├── demo.html                       # Standalone browser demo
├── building-integration.md         # Integration documentation
├── README.md                       # This file
└── LICENSE                         # MIT License
```

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📚 Citation

### Academic Citation

If you use this codebase in your research or project, please cite:

```bibtex
@software{lowpoly_building_designer,
  title = {LowPolyBuildingDesigner: A React Component for 3D Low-Poly Building Design},
  author = {Drift Johnson},
  year = {2025},
  url = {https://github.com/MushroomFleet/LowPolyBuildings-JSX},
  version = {1.0.0}
}
```

### Donate

If you find this project useful, consider supporting its development:

[![Ko-Fi](https://cdn.ko-fi.com/cdn/kofi3.png?v=3)](https://ko-fi.com/driftjohnson)
