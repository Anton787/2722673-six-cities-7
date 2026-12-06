import {useEffect} from 'react';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {fetchFavorites} from '@/store/favorite-actions';
import {selectAuthorizationStatus} from '@/store/selectors';
import AppRouter from '@router/app-router/app-router';

function App() {
  const dispatch = useAppDispatch();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);

  useEffect(() => {
    if (authorizationStatus === 'authorized') {
      void dispatch(fetchFavorites());
    }
  }, [authorizationStatus, dispatch]);

  return <AppRouter />;
}

export default App;
