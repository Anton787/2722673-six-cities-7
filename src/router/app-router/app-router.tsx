import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import {AppPath} from '@router/paths';
import MainPage from '@pages/main-page/main-page';
import LoginPage from '@pages/login-page/login-page';
import FavoritesPage from '@pages/favorites-page/favorites-page';
import OfferPage from '@pages/offer-page/offer-page';
import NotFoundPage from '@pages/not-found-page/not-found-page';
import PrivateRoute from '@router/private-route/private-route';

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path={AppPath.Main}
          element={
            <MainPage />
          }
        />
        <Route
          path={AppPath.Login}
          element={
            <LoginPage />
          }
        />
        <Route
          path={AppPath.Favorites}
          element={
            <PrivateRoute>
              <FavoritesPage />
            </PrivateRoute>
          }
        />
        <Route
          path={AppPath.Offer}
          element={
            <OfferPage />
          }
        />
        <Route path={AppPath.NotFound} element={<Navigate to={AppPath.OfferNotFound} replace />} />
        <Route path={AppPath.OfferNotFound} element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;

