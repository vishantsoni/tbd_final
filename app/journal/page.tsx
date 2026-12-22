import type { Metadata } from 'next';
import App from '../../src/App';

export const metadata: Metadata = {
  title: 'TBD Wellness Journal & Blog – Nutrition & Assay Guides',
  description:
    'Read evidence-based essays, ingredient breakdowns, and wellness research articles from the TBD Wellness clinical formulation team.',
  openGraph: {
    images: [{ url: '/assets/aistudio/coreaa_daily_strip_hd.webp' }],
  },
};

export default function JournalRoute() {
  return <App />;
}
