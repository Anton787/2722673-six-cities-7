import {render} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router-dom';
import type {ReactNode} from 'react';
import {createTestStore, TEST_USER} from '@/tests/test-utils';
import {checkAuth, resetAuthorization} from '@/store/auth-actions';

export function renderWithStore(children: ReactNode, signedIn = false) {
  const {store} = createTestStore();
  store.dispatch(signedIn ? checkAuth.fulfilled(TEST_USER, 'session', undefined) : resetAuthorization());
  render(<Provider store={store}><MemoryRouter>{children}</MemoryRouter></Provider>);
}
