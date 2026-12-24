import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import App from '../../App.tsx';
import { saveSampleState } from './sample-state.ts';

export default function ScreenshotApp() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void saveSampleState(AsyncStorage).then(() => setReady(true));
  }, []);

  return ready ? <App /> : null;
}
