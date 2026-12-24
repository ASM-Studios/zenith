import { useState } from 'react';
import type { Place } from '../location/place.ts';
import { useActive } from './useActive.tsx';
import { cameraFor, moveCamera, zoomCamera, type MapCamera } from './map-camera.ts';

export interface MapControls {
  camera: MapCamera;
  setCamera: (camera: MapCamera) => void;
  move: (dx: number, dy: number) => void;
  zoom: (steps: number) => void;
  recenter: () => void;
}

export function useMapCamera(place: Place | null): MapControls {
  const active = useActive();
  const [camera, setCamera] = useState(() => cameraFor(place));
  const [shownPlace, setShownPlace] = useState(place);

  if (active && place !== shownPlace) {
    setShownPlace(place);
    setCamera(cameraFor(place));
  }

  return {
    camera,
    setCamera,
    move: (dx, dy) => setCamera(moveCamera(camera, dx, dy)),
    zoom: (steps) => setCamera(zoomCamera(camera, steps)),
    recenter: () => setCamera(cameraFor(place)),
  };
}
