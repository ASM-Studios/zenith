import { useCallback, useState } from 'react';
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

export function useMapCamera(place: Place | null, onMove: () => void): MapControls {
  const active = useActive();
  const [camera, updateCamera] = useState(() => cameraFor(place));
  const [shownPlace, setShownPlace] = useState(place);

  if (active && place !== shownPlace) {
    setShownPlace(place);
    updateCamera(cameraFor(place));
  }

  const setCamera = useCallback(
    (next: MapCamera) => {
      onMove();
      updateCamera(next);
    },
    [onMove],
  );

  return {
    camera,
    setCamera,
    move: (dx, dy) => setCamera(moveCamera(camera, dx, dy)),
    zoom: (steps) => setCamera(zoomCamera(camera, steps)),
    recenter: () => setCamera(cameraFor(place)),
  };
}
