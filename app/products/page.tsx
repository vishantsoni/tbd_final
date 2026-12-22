import type { Metadata } from 'next';
import App from '../../src/App';

export const metadata: Metadata = {
  title: 'Clinical Formulations & Supplements | TBD Wellness',
  description:
    'Browse lab-tested nutraceuticals including COREAA™ Daily Vitality, standardized botanicals, and cellular nutrition strips with full milligram transparency.',
};

export default function ProductsRoute() {
  return <App />;
}
