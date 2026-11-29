import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AIRWISE AI | Family Air Quality Assistant',
  description: 'Understand your local air and plan healthier, lower-emission days for your household.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
