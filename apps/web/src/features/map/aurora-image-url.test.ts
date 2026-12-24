import { afterEach, expect, test, vi } from 'vitest';
import { auroraImageUrl } from './aurora-image-url.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('gives no image when the browser has no canvas', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  expect(auroraImageUrl([])).toBeNull();
});

test('encodes the drawn aurora as a data address, the only kind the security policy allows', () => {
  const putImageData = vi.fn<CanvasRenderingContext2D['putImageData']>();
  vi.stubGlobal('ImageData', vi.fn<() => void>());
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() =>
    Object.assign(Object.create(null), { putImageData }),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAAA');
  expect(auroraImageUrl([])).toBe('data:image/png;base64,AAAA');
  expect(putImageData).toHaveBeenCalledOnce();
});
