import type { Metadata } from 'next';
import App from '../../src/App';

export const metadata: Metadata = {
  title: 'Verified Patient & Customer Reviews | TBD Wellness',
  description:
    'Explore 3,420+ verified reviews for COREAA™ Daily Vitality and TBD Wellness formulations with batch-linked authenticity.',
};

export default function ReviewsRoute() {
  return <App />;
}
