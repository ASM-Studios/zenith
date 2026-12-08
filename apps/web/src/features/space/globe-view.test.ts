import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { fakeRenderer, overlayImage, stubColorScheme, stubResizeObserver } from './globe-test-doubles.ts';
import type { GlobeView } from './globe-view.ts';
import { mountGlobeView } from './globe-view.ts';

let container: HTMLElement;
let observers: ReturnType<typeof stubResizeObserver>;
let scheme: ReturnType<typeof stubColorScheme>;
let view: GlobeView | undefined;

function mount(width = 800, height = 600) {
  Object.defineProperty(container, 'clientWidth', { configurable: true, value: width });
  Object.defineProperty(container, 'clientHeight', { configurable: true, value: height });
  const renderer = fakeRenderer();
  const mounted = mountGlobeView(container, () => renderer);
  view = mounted;
  return { renderer, view: mounted };
}

function keyDown(key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, cancelable: true });
  container.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  observers = stubResizeObserver();
  scheme = stubColorScheme();
  container = document.createElement('div');
  document.body.append(container);
});

afterEach(() => {
  view?.dispose();
  view = undefined;
  container.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('globe view', () => {
  test('puts the renderer canvas in the container', () => {
    const { renderer } = mount();

    expect(renderer.domElement.parentElement).toBe(container);
  });

  test('renders nothing while the container is 0x0', () => {
    const { renderer } = mount(0, 0);

    observers.fire();

    expect(renderer.setSize).not.toHaveBeenCalled();
    expect(renderer.render).not.toHaveBeenCalled();
  });

  test('renders once at the container size when the observer fires', () => {
    const { renderer } = mount();

    expect(renderer.render).not.toHaveBeenCalled();
    observers.fire();

    expect(renderer.setSize).toHaveBeenCalledWith(800, 600, false);
    expect(renderer.render).toHaveBeenCalledTimes(1);
  });

  test('renders again and keeps the key from the page after a key moves the camera', () => {
    const { renderer } = mount();

    const event = keyDown('ArrowRight');

    expect(renderer.render).toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  test('leaves other keys to the page', () => {
    const { renderer } = mount();

    const event = keyDown('a');

    expect(renderer.render).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  test('does not render again while nothing changes', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'requestAnimationFrame', 'cancelAnimationFrame'] });
    const { renderer } = mount();
    observers.fire();

    vi.advanceTimersByTime(1000);

    expect(renderer.render).toHaveBeenCalledTimes(1);
  });

  test('repaints when the colour scheme changes', () => {
    const { renderer } = mount();

    scheme.fire();

    expect(renderer.render).toHaveBeenCalledTimes(1);
  });

  test('renders once when the overlay changes', () => {
    const { renderer, view: mounted } = mount();

    mounted.setOverlay(overlayImage());

    expect(renderer.render).toHaveBeenCalledTimes(1);

    mounted.setOverlay(null);

    expect(renderer.render).toHaveBeenCalledTimes(2);
  });

  test('releases the canvas, renderer, observer and listeners on dispose', () => {
    const { renderer, view: mounted } = mount();
    const [observer] = observers.instances;
    expect(observer?.observed).toEqual([container]);
    expect(scheme.listenerCount()).toBe(1);

    mounted.dispose();
    view = undefined;
    keyDown('ArrowRight');

    expect(container.contains(renderer.domElement)).toBe(false);
    expect(renderer.dispose).toHaveBeenCalledTimes(1);
    expect(observer?.disconnected).toBe(true);
    expect(scheme.listenerCount()).toBe(0);
    expect(renderer.render).not.toHaveBeenCalled();
  });
});
