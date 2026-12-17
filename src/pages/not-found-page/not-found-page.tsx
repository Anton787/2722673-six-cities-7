import {Link} from 'react-router-dom';
import {TestId} from '@/constants/test-id';
import Page from '@components/page/page';
import {AppPath} from '@router/paths';

function NotFoundPage() {
  return (
    <Page className="page page--gray">
      <main className="page__main container">
        <h1 data-testid={TestId.NotFoundTitle}>404 Not Found</h1>
        <p>Страница, которую вы ищете, не существует.</p>
        <Link to={AppPath.Main}>Вернуться на главную</Link>
      </main>
    </Page>
  );
}

export default NotFoundPage;
