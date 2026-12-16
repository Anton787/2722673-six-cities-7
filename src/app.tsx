import {useEffect} from 'react';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {fetchFavorites} from '@/store/favorite-actions';
import {selectShouldFetchFavorites} from '@/store/selectors';
import AppRouter from '@router/app-router/app-router';

function App() {
  const dispatch = useAppDispatch();
  const shouldFetchFavorites = useAppSelector(selectShouldFetchFavorites);

  useEffect(() => {
    if (shouldFetchFavorites) {
      void dispatch(fetchFavorites());
    }
  }, [shouldFetchFavorites, dispatch]);

  return <AppRouter />;
}

export default App;
