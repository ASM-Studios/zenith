export interface GlobeColors {
  ocean: string;
  land: string;
  graticule: string;
}

const LIGHT_COLORS: GlobeColors = {
  ocean: '#f5f7fa',
  land: '#6b7585',
  graticule: '#e3e7ee',
};

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

function tokenOr(style: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = style.getPropertyValue(name).trim();
  return value === '' ? fallback : value;
}

export function readGlobeColors(): GlobeColors {
  const style = getComputedStyle(document.documentElement);
  return {
    ocean: tokenOr(style, '--page', LIGHT_COLORS.ocean),
    land: tokenOr(style, '--text-muted', LIGHT_COLORS.land),
    graticule: tokenOr(style, '--border', LIGHT_COLORS.graticule),
  };
}

export function watchColorScheme(onChange: () => void): () => void {
  const query = window.matchMedia(DARK_SCHEME_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
