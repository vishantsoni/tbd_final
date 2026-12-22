import type { Metadata } from 'next';
import App from '../../src/App';

export const metadata: Metadata = {
  title: 'HEPATOX-A Liver Health Support (1 × 10 Tablets) | TBD Wellness',
  description:
    'Shop HEPATOX-A Liver Health Support by TBD Wellness at ₹290 (MRP ₹340)—12 herbal & nutrient compounds including Milk Thistle 80%, NAC, Curcumin 95%, and Choline in an Aluminium Foil Strip.',
  openGraph: {
    images: [{ url: '/assets/aistudio/hepatox_a_hero_studio.webp' }],
  },
};

export default function HepatoxARoute() {
  return <App />;
}
