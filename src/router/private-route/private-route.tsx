import {Navigate} from 'react-router-dom';
import Page from '@components/page/page';
import {AppPath} from '@router/paths';
import Spinner from '@components/spinner/spinner';
import {useAppSelector} from '@/hooks/use-app-selector';
import {selectAuthorizationStatus} from '@/store/selectors';

type PrivateRouteProps = {
  children: JSX.Element;
};

function PrivateRoute({children}: PrivateRouteProps) {
  const status = useAppSelector(selectAuthorizationStatus);

  if (status === 'unknown') {
    return <Page><Spinner /></Page>;
  }

  return status === 'authorized' ? children : <Navigate to={AppPath.Login} replace />;
}

export default PrivateRoute;
