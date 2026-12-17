import {renderHook} from '@testing-library/react';
import {expect, it, vi} from 'vitest';
import {TEST_OFFER} from '@/tests/test-utils';
import useMap from '@/hooks/use-map';

it('centers Leaflet on the selected city and removes both map instances', () => {
  const ref = {current: document.createElement('section')};
  const {result, rerender, unmount} = renderHook((city) => useMap(ref, city), {initialProps: TEST_OFFER.city});
  const first = result.current;
  if (!first) {
    throw new Error('Map was not created');
  }
  expect(first.getCenter().lat).toBeCloseTo(TEST_OFFER.city.location.latitude);
  const removeFirst = vi.spyOn(first, 'remove');
  rerender({name: 'Hamburg', location: {latitude: 53.55, longitude: 10, zoom: 10}});
  expect(removeFirst).toHaveBeenCalledOnce();
  expect(result.current?.getZoom()).toBe(10);
  if (!result.current) {
    throw new Error('Map was not recreated');
  }
  const removeSecond = vi.spyOn(result.current, 'remove');
  unmount();
  expect(removeSecond).toHaveBeenCalledOnce();
});
