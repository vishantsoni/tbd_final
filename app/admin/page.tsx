import type { Metadata } from 'next';
import App from '../../src/App';

export const metadata: Metadata = {
  title: 'Executive Admin Portal | TBD Wellness',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRoute() {
  return <App />;
}
