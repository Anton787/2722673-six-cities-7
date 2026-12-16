import type {ReactNode} from 'react';
import Header from '@components/header/header';

type PageProps = {
  className?: string;
  children: ReactNode;
};

function Page({className = 'page', children}: PageProps) {
  return (
    <div className={className}>
      <Header />
      {children}
    </div>
  );
}

export default Page;
