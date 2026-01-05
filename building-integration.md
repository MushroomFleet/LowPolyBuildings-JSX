# LowPolyBuildingDesigner Integration Guide

A comprehensive guide for integrating the `LowPolyBuildingDesigner.jsx` component into your existing React application.

---

## Table of Contents

1. [Pre-Integration Assessment](#1-pre-integration-assessment)
2. [Dependency Installation](#2-dependency-installation)
3. [File Integration](#3-file-integration)
4. [Basic Usage](#4-basic-usage)
5. [Advanced Configuration](#5-advanced-configuration)
6. [State Management Integration](#6-state-management-integration)
7. [Styling Customization](#7-styling-customization)
8. [Export Handling](#8-export-handling)
9. [TypeScript Support](#9-typescript-support)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Pre-Integration Assessment

Before integrating the component, assess your existing codebase:

### 1.1 Check React Version

```bash
# Check your React version
npm list react
# or
yarn list react
```

**Requirements:**
- React 18.0.0 or higher
- React DOM 18.0.0 or higher

If using an older version:
```bash
npm install react@^18.2.0 react-dom@^18.2.0
```

### 1.2 Check for Three.js

```bash
npm list three
```

The component requires Three.js r128 or higher. If not installed or outdated:
```bash
npm install three@^0.160.0
```

### 1.3 Assess Build System

Verify your project uses one of these build systems:
- **Vite** (recommended)
- **Create React App**
- **Next.js**
- **Webpack** (custom)

### 1.4 Check Module System

The component uses ES6 modules. Ensure your `package.json` has:
```json
{
  "type": "module"
}
```

Or that your bundler is configured for ES6 imports.

### 1.5 Directory Structure Assessment

Identify where components live in your project:
```
your-project/
├── src/
│   ├── components/     ← Component goes here
│   ├── hooks/          ← Optional: extract hooks
│   ├── utils/          ← Optional: extract utilities
│   └── App.jsx
├── package.json
└── ...
```

---

## 2. Dependency Installation

### 2.1 Required Dependencies

```bash
# Using npm
npm install three

# Using yarn
yarn add three

# Using pnpm
pnpm add three
```

### 2.2 Optional: TypeScript Definitions

```bash
npm install --save-dev @types/three
```

### 2.3 Verify Installation

Create a test file to verify Three.js works:

```javascript
// test-three.js
import * as THREE from 'three';
console.log('Three.js version:', THREE.REVISION);
```

---

## 3. File Integration

### 3.1 Copy Component File

Copy `LowPolyBuildingDesigner.jsx` to your components directory:

```bash
cp LowPolyBuildingDesigner.jsx ./src/components/
```

### 3.2 Project Structure Options

**Option A: Single File (Simple)**
```
src/
└── components/
    └── LowPolyBuildingDesigner.jsx
```

**Option B: Modular (Recommended for large projects)**
```
src/
└── components/
    └── LowPolyBuildingDesigner/
        ├── index.jsx              # Main component
        ├── Scene.jsx              # 3D viewport
        ├── ExportImportModal.jsx  # Modal component
        ├── hooks/
        │   └── useBuildingDesigner.js
        ├── utils/
        │   ├── geometry.js        # createGeometry function
        │   ├── exporters.js       # JSON, OBJ, GLTF exporters
        │   └── constants.js       # PALETTE, COMPONENT_TYPES, etc.
        └── styles.js              # Style objects
```

### 3.3 Import Verification

Test the import in your application:

```javascript
// App.jsx
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <LowPolyBuildingDesigner />
    </div>
  );
}

export default App;
```

---

## 4. Basic Usage

### 4.1 Minimal Implementation

```jsx
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function BuildingEditor() {
  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <LowPolyBuildingDesigner />
    </div>
  );
}
```

### 4.2 With Save Callback

```jsx
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function BuildingEditor() {
  const handleSave = (parts) => {
    console.log('Building data:', parts);
    // Send to API, save to localStorage, etc.
    localStorage.setItem('building', JSON.stringify(parts));
  };

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <LowPolyBuildingDesigner 
        onSave={handleSave}
        title="MY BUILDING EDITOR"
      />
    </div>
  );
}
```

### 4.3 With Initial Design

```jsx
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function BuildingEditor() {
  // Load existing design
  const savedDesign = JSON.parse(localStorage.getItem('building')) || [];

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <LowPolyBuildingDesigner 
        initialDesign={savedDesign}
        onSave={(parts) => localStorage.setItem('building', JSON.stringify(parts))}
      />
    </div>
  );
}
```

### 4.4 Modal/Dialog Usage

```jsx
import { useState } from 'react';
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function App() {
  const [editorOpen, setEditorOpen] = useState(false);
  const [buildingData, setBuildingData] = useState(null);

  return (
    <div>
      <button onClick={() => setEditorOpen(true)}>
        Open Building Editor
      </button>

      {editorOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          background: 'rgba(0,0,0,0.8)'
        }}>
          <LowPolyBuildingDesigner
            initialDesign={buildingData}
            onSave={(parts) => {
              setBuildingData(parts);
              setEditorOpen(false);
            }}
            onCancel={() => setEditorOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
```

---

## 5. Advanced Configuration

### 5.1 Available Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialDesign` | `Array` | `null` | Array of part objects to load |
| `onSave` | `Function` | `null` | Callback when Save is clicked: `(parts) => void` |
| `onCancel` | `Function` | `null` | Callback when Cancel is clicked |
| `onChange` | `Function` | `null` | Callback on every change: `(parts) => void` |
| `title` | `String` | `'BUILDING DESIGNER'` | Header title text |
| `showHeader` | `Boolean` | `true` | Show/hide header bar |
| `showFooter` | `Boolean` | `true` | Show/hide footer bar |

### 5.2 Real-time Sync with onChange

```jsx
import { useState } from 'react';
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function BuildingEditor() {
  const [currentParts, setCurrentParts] = useState([]);
  const [polygonCount, setPolygonCount] = useState(0);

  const handleChange = (parts) => {
    setCurrentParts(parts);
    // Calculate stats, update preview, etc.
    const count = parts.reduce((acc, p) => acc + (p.mirrored ? 2 : 1) * 12, 0);
    setPolygonCount(count);
  };

  return (
    <div>
      <div>Live Stats: {currentParts.length} parts, ~{polygonCount} polygons</div>
      <LowPolyBuildingDesigner onChange={handleChange} />
    </div>
  );
}
```

### 5.3 Headless Mode (Custom UI)

```jsx
// Use the exported hook directly
import { useBuildingDesigner } from './components/LowPolyBuildingDesigner';

function CustomBuildingUI() {
  const {
    parts,
    selectedId,
    selectedPart,
    addPart,
    updatePart,
    deletePart,
    setSelectedId,
    clearAll,
  } = useBuildingDesigner([]);

  return (
    <div>
      {/* Build your own custom UI */}
      <button onClick={() => addPart('wall')}>Add Wall</button>
      <button onClick={() => addPart('roof')}>Add Roof</button>
      {/* ... */}
    </div>
  );
}
```

---

## 6. State Management Integration

### 6.1 Redux Integration

```jsx
// buildingSlice.js
import { createSlice } from '@reduxjs/toolkit';

const buildingSlice = createSlice({
  name: 'building',
  initialState: {
    parts: [],
    lastSaved: null,
  },
  reducers: {
    setParts: (state, action) => {
      state.parts = action.payload;
    },
    saveBuild: (state, action) => {
      state.parts = action.payload;
      state.lastSaved = new Date().toISOString();
    },
  },
});

export const { setParts, saveBuild } = buildingSlice.actions;
export default buildingSlice.reducer;

// BuildingEditor.jsx
import { useSelector, useDispatch } from 'react-redux';
import { saveBuild, setParts } from './store/buildingSlice';
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function BuildingEditor() {
  const dispatch = useDispatch();
  const parts = useSelector(state => state.building.parts);

  return (
    <LowPolyBuildingDesigner
      initialDesign={parts}
      onChange={(parts) => dispatch(setParts(parts))}
      onSave={(parts) => dispatch(saveBuild(parts))}
    />
  );
}
```

### 6.2 Zustand Integration

```jsx
// useBuildingStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useBuildingStore = create(
  persist(
    (set) => ({
      parts: [],
      setParts: (parts) => set({ parts }),
      clearParts: () => set({ parts: [] }),
    }),
    { name: 'building-storage' }
  )
);

// BuildingEditor.jsx
import useBuildingStore from './stores/useBuildingStore';
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function BuildingEditor() {
  const { parts, setParts } = useBuildingStore();

  return (
    <LowPolyBuildingDesigner
      initialDesign={parts}
      onSave={setParts}
    />
  );
}
```

### 6.3 Context API Integration

```jsx
// BuildingContext.jsx
import { createContext, useContext, useState } from 'react';

const BuildingContext = createContext();

export function BuildingProvider({ children }) {
  const [buildingData, setBuildingData] = useState([]);

  return (
    <BuildingContext.Provider value={{ buildingData, setBuildingData }}>
      {children}
    </BuildingContext.Provider>
  );
}

export const useBuilding = () => useContext(BuildingContext);

// BuildingEditor.jsx
import { useBuilding } from './context/BuildingContext';
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

function BuildingEditor() {
  const { buildingData, setBuildingData } = useBuilding();

  return (
    <LowPolyBuildingDesigner
      initialDesign={buildingData}
      onSave={setBuildingData}
    />
  );
}
```

---

## 7. Styling Customization

### 7.1 Override Container Styles

Wrap the component and apply custom styles:

```jsx
<div style={{ 
  width: '100%', 
  height: '600px',
  border: '2px solid #333',
  borderRadius: '12px',
  overflow: 'hidden'
}}>
  <LowPolyBuildingDesigner showFooter={false} />
</div>
```

### 7.2 CSS Variables (Fork Required)

To deeply customize, fork the component and replace the `styles` object:

```javascript
// In your forked component
const styles = {
  container: {
    // Your custom styles
    background: 'linear-gradient(135deg, #1e3a5f 0%, #0d1b2a 100%)',
    fontFamily: 'your-font, sans-serif',
  },
  // ... override other styles
};
```

### 7.3 Theme Integration (CSS-in-JS)

For styled-components or Emotion users:

```jsx
import styled from 'styled-components';
import LowPolyBuildingDesigner from './components/LowPolyBuildingDesigner';

const ThemedContainer = styled.div`
  width: 100%;
  height: 100vh;
  
  /* Override internal styles via CSS specificity */
  & input[type="range"] {
    accent-color: ${props => props.theme.primary};
  }
`;

function BuildingEditor() {
  return (
    <ThemedContainer>
      <LowPolyBuildingDesigner />
    </ThemedContainer>
  );
}
```

---

## 8. Export Handling

### 8.1 Intercept Exports

Modify the component to emit exports instead of downloading:

```jsx
// In your integration
const handleExport = (format, data) => {
  switch (format) {
    case 'json':
      // Send to API
      api.saveBuilding(data);
      break;
    case 'gltf':
      // Upload to CDN
      uploadToCDN(data, 'building.gltf');
      break;
  }
};
```

### 8.2 Use Exported GLTF in Three.js Scene

```jsx
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

function BuildingModel({ gltfData }) {
  // If you have the GLTF as a data URI or blob URL
  const gltf = useLoader(GLTFLoader, gltfData);
  
  return <primitive object={gltf.scene} />;
}
```

### 8.3 Server-Side Storage

```jsx
const handleSave = async (parts) => {
  try {
    const response = await fetch('/api/buildings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'My Building',
        parts: parts,
        createdAt: new Date().toISOString()
      })
    });
    const { id } = await response.json();
    console.log('Building saved with ID:', id);
  } catch (error) {
    console.error('Failed to save:', error);
  }
};
```

---

## 9. TypeScript Support

### 9.1 Type Definitions

Create a types file:

```typescript
// types/building.ts

export interface BuildingPart {
  id: string;
  type: ComponentType;
  name: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  scaleXYZ: [number, number, number];
  mirrored: boolean;
  visible: boolean;
  vertexColors: number[] | null;
}

export type ComponentType = 
  | 'foundation' | 'wall' | 'roof' | 'window' | 'door' 
  | 'chimney' | 'balcony' | 'pillar' | 'stairs'
  | 'cube' | 'cylinder' | 'cone' | 'sphere' | 'wedge' 
  | 'pyramid' | 'arch' | 'torus'
  | 'fence' | 'planter' | 'antenna' | 'dome' | 'ramp' | 'beam';

export interface LowPolyBuildingDesignerProps {
  initialDesign?: BuildingPart[] | null;
  onSave?: (parts: BuildingPart[]) => void;
  onCancel?: () => void;
  onChange?: (parts: BuildingPart[]) => void;
  title?: string;
  showHeader?: boolean;
  showFooter?: boolean;
}
```

### 9.2 Convert Component to TypeScript

Rename to `.tsx` and add types:

```tsx
// LowPolyBuildingDesigner.tsx
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { BuildingPart, LowPolyBuildingDesignerProps } from '../types/building';

export default function LowPolyBuildingDesigner({
  initialDesign = null,
  onSave = null,
  onCancel = null,
  onChange = null,
  title = 'BUILDING DESIGNER',
  showHeader = true,
  showFooter = true,
}: LowPolyBuildingDesignerProps): JSX.Element {
  // ... component implementation
}
```

---

## 10. Troubleshooting

### 10.1 Common Issues

**Issue: "THREE is not defined"**
```bash
# Ensure Three.js is installed
npm install three
```

**Issue: Component doesn't render**
```jsx
// Ensure container has explicit dimensions
<div style={{ width: '100%', height: '100vh' }}> {/* Required! */}
  <LowPolyBuildingDesigner />
</div>
```

**Issue: Canvas is black**
- Check browser console for WebGL errors
- Ensure hardware acceleration is enabled
- Try a different browser

**Issue: Exports not working**
- Check browser popup blocker settings
- Ensure `downloadFile` function has DOM access

### 10.2 Performance Optimization

For large scenes (40+ parts):

```jsx
// Limit polygon count
const MAX_POLYGONS = 1000;

const handleChange = (parts) => {
  const polyCount = calculatePolygons(parts);
  if (polyCount > MAX_POLYGONS) {
    alert('Maximum polygon limit reached!');
  }
};
```

### 10.3 Mobile Support

The component works on mobile but consider:

```jsx
// Adjust for touch
<div style={{ 
  width: '100%', 
  height: 'calc(100vh - 60px)', // Account for mobile browser chrome
  touchAction: 'none' // Prevent scroll interference
}}>
  <LowPolyBuildingDesigner />
</div>
```

### 10.4 Next.js Specific

For Next.js, use dynamic import:

```jsx
// pages/editor.jsx
import dynamic from 'next/dynamic';

const LowPolyBuildingDesigner = dynamic(
  () => import('../components/LowPolyBuildingDesigner'),
  { ssr: false } // Three.js requires browser APIs
);

export default function EditorPage() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <LowPolyBuildingDesigner />
    </div>
  );
}
```

---

## Quick Start Checklist

- [ ] React 18+ installed
- [ ] Three.js installed (`npm install three`)
- [ ] Component file copied to `src/components/`
- [ ] Container element has explicit width/height
- [ ] Basic import test passes
- [ ] Save/Cancel callbacks configured
- [ ] Export functionality tested

---

## Support

For issues, feature requests, or contributions, visit:
**https://github.com/MushroomFleet/LowPolyBuildings-JSX**
