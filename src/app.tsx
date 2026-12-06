import type {DetailedOffer, Offer, Review} from '@/types/offer';
import AppRouter from '@router/app-router/app-router';

type AppProps = {
  favorites: Offer[];
  detailedOffers: DetailedOffer[];
  comments: Record<string, Review[]>;
};

function App({favorites, detailedOffers, comments}: AppProps) {
  return <AppRouter favorites={favorites} detailedOffers={detailedOffers} comments={comments} />;
}

export default App;
