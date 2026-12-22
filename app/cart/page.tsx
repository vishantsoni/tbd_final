import type { Metadata } from 'next';
import App from '../../src/App';

export const metadata: Metadata = {
  title: 'Shopping Bag & Express Checkout | TBD Wellness',
  description:
    'Review your TBD Wellness cart and complete secure Razorpay checkout with 24-hour cold-chain Pan-India dispatch.',
};

export default function CartRoute() {
  return <App />;
}
