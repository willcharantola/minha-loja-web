import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import { APP_NAME, APP_URL } from '@/config/app';
import './globals.css';

const montserrat = Montserrat({
  variable: '--fonte-montserrat',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: 'Cadastre seus produtos e compartilhe sua loja com um link único no WhatsApp e no Instagram.',
};

export const viewport: Viewport = {
  themeColor: '#22c55e',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={montserrat.variable}>
      <body>{children}</body>
    </html>
  );
}
