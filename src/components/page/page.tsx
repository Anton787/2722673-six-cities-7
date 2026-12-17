import type {ReactNode} from 'react';
import {TestId} from '@/constants/test-id';
import Header from '@components/header/header';

type PageProps = {
  className?: string;
  children: ReactNode;
};

function Page({className = 'page', children}: PageProps) {
  return (
    <div className={className} data-testid={TestId.Page}>
      <Header />
      {children}
    </div>
  );
}

export default Page;
