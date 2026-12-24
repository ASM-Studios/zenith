export const RADAR = {
  framesUrl: 'https://api.rainviewer.com/public/weather-maps.json',
  tileHost: 'https://tilecache.rainviewer.com',
  tileSize: 512,
  maxTileZoom: 7,
  credit: { label: 'Weather data by RainViewer', url: 'https://www.rainviewer.com/' },
} as const;
