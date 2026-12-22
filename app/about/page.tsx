import type { Metadata } from 'next';
import App from '../../src/App';

export const metadata: Metadata = {
  title: 'About TBD Wellness – Clinical Formulation & Lab Assays',
  description:
    'Learn how TBD Wellness engineers COREAA™ with disclosed clinical dosages, ISO 17025 batch COAs, and moisture-sealed Aluminium Foil Strip packaging.',
};

export default function AboutRoute() {
  return <App />;
}
