export interface SoftwareLibrary {
  name: string;
  url: string;
  license: string;
  use: string;
}

export const softwareLibraries: readonly SoftwareLibrary[] = [
  {
    name: 'Astronomy Engine',
    url: 'https://github.com/cosinekitty/astronomy',
    license: 'MIT',
    use: 'Sun, Moon and planet positions',
  },
  {
    name: 'aacgmv2',
    url: 'https://github.com/aburrell/aacgmv2',
    license: 'MIT',
    use: 'Geographic to AACGM coordinates for OVATION',
  },
  { name: 'three.js', url: 'https://github.com/mrdoob/three.js', license: 'MIT', use: 'Interactive Earth globe' },
  {
    name: 'world-atlas',
    url: 'https://github.com/topojson/world-atlas',
    license: 'ISC',
    use: 'Natural Earth land outlines as TopoJSON',
  },
  {
    name: 'topojson-client',
    url: 'https://github.com/topojson/topojson-client',
    license: 'ISC',
    use: 'TopoJSON to line geometry',
  },
  {
    name: 'tz-lookup',
    url: 'https://github.com/darkskyapp/tz-lookup',
    license: 'CC0-1.0',
    use: 'Time zone of a place',
  },
];
