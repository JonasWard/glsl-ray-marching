import { Canvas } from '@react-three/fiber';
import React, { LegacyRef, useEffect, useMemo, useState } from 'react';
import { useData } from '../state';
import { AttributeNames } from '../modelDefinition/enums/attributeNames';
import { patternFromState } from '../pattern/fromState';
import { fragmentShader, getUniformValues } from './shaderConstructor';
import vsSource from 'src/Shaders/tpmsVertexShader.glsl?raw';
import { DataEntry, StateDataType } from 'url-safe-bitpacking';

const size = 1000;

// prettier-ignore
const vertices = new Float32Array([
  -size, -size, 0,
  size, -size, 0,
  size, size, 0,
  size, size, 0,
  -size, size, 0, 
  -size, -size, 0
]);

// prettier-ignore
const uvs = new Float32Array([
  -size, -size,
  size, -size,
  size, size,
  size, size,
  -size, size, 
  -size, -size
]);

const Plane: React.FC<{ data: StateDataType }> = ({ data }) => {
  const values = useMemo(() => getUniformValues(patternFromState(data)), [data]);
  // the material has to keep the same uniforms object, only the values in it change
  const uniforms = useMemo(() => Object.fromEntries(Object.entries(values).map(([name, value]) => [name, { value }])), []);
  Object.entries(values).forEach(([name, value]) => (uniforms[name].value = value));

  return (
    <mesh>
      <bufferGeometry>
        <bufferAttribute attach='attributes-position' count={6} array={vertices} itemSize={3} />
        <bufferAttribute attach='attributes-uv' count={6} array={uvs} itemSize={2} />
      </bufferGeometry>
      <shaderMaterial uniforms={uniforms} fragmentShader={fragmentShader} vertexShader={vsSource} />
    </mesh>
  );
};

export const ThreeCanvas: React.FC<{
  canvasRef: LegacyRef<HTMLCanvasElement>;
  updateEntry: (update: DataEntry | DataEntry[]) => void;
  renderData: StateDataType;
}> = ({ canvasRef, updateEntry, renderData }) => {
  const data = useData((s) => s.data);

  const isFullScreen = (data[AttributeNames.Viewport] as any)[AttributeNames.CanvasFullScreen].s.value;

  const [width, setWidth] = useState('100%');
  const [height, setHeight] = useState('100%');

  const handleZoomAndRotation = (zoomScale?: number, rotateAngle?: number, currentMousePosition?: { x: number; y: number }) => {
    const zoomEntry = (useData.getState().data[AttributeNames.Viewport] as any)[AttributeNames.MousePosition][AttributeNames.ZoomLevel];
    const rotateEntry = (useData.getState().data[AttributeNames.Viewport] as any)[AttributeNames.MousePosition][AttributeNames.Rotation];

    const entriesToUpdate: DataEntry[] = [];
    if (zoomScale) entriesToUpdate.push({ ...zoomEntry, value: zoomEntry.value * zoomScale });
    if (rotateAngle) entriesToUpdate.push({ ...rotateEntry, value: (rotateEntry.value + rotateAngle + rotateEntry.max) % rotateEntry.max });

    if (entriesToUpdate.length) useData.getState().updateDataEntryNonThrottled(entriesToUpdate);
  };

  const handleWidthHeight = () => {
    const data = useData.getState().data[AttributeNames.Viewport];
    const hasCanvasDimensionsDefined = !(data as any)[AttributeNames.CanvasFullScreen].s.value;

    setWidth(hasCanvasDimensionsDefined ? (data as any)[AttributeNames.CanvasFullScreen].v[AttributeNames.CanvasWidth].value : '100%');
    setHeight(hasCanvasDimensionsDefined ? (data as any)[AttributeNames.CanvasFullScreen].v[AttributeNames.CanvasHeight].value : '100%');
  };

  useEffect(() => {
    handleWidthHeight();
  }, [data]);

  useEffect(() => {
    handleWidthHeight();
    handleZoomAndRotation();

    const onResize = () => handleWidthHeight();
    const onWheel = (e: WheelEvent) => {
      if (e.shiftKey) handleZoomAndRotation(undefined, (e.deltaX < 0 ? 0.5 : -0.5) * (e.altKey ? 0.1 : 1));
      else if (e.deltaY) handleZoomAndRotation(1 + (e.deltaY < 0 ? 0.15 : -0.15) * (e.altKey ? 0.1 : 1));
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('wheel', onWheel);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheel);
    };
  }, []);

  return (
    <Canvas
      gl={{ preserveDrawingBuffer: true }}
      key='threejs-canvas'
      ref={canvasRef}
      orthographic
      // with a fixed size, one pixel of the canvas is one pixel of the image
      dpr={isFullScreen ? [1, 2] : 1}
      camera={{ zoom: 100, position: [0, 0, 1] }}
      style={{ width, height }}
    >
      <Plane data={renderData} />
    </Canvas>
  );
};
