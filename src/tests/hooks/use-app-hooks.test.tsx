import {Provider} from 'react-redux';
import {act, renderHook} from '@testing-library/react';
import {expect, it} from 'vitest';
import {changeCity} from '@/store/action';
import {createTestStore} from '@/tests/test-utils';
import {selectCity} from '@/store/selectors';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';

it('connects the typed hooks to the current provider', () => {
  const {store} = createTestStore();
  const {result} = renderHook(() => ({dispatch: useAppDispatch(), city: useAppSelector(selectCity)}), {
    wrapper: ({children}) => <Provider store={store}>{children}</Provider>,
  });
  act(() => {
    result.current.dispatch(changeCity('Brussels'));
  });
  expect(result.current.city).toBe('Brussels');
});
