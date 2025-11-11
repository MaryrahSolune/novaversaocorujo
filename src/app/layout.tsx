
import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter as FontSans, Uncial_Antiqua as FontCeltic, Dancing_Script as FontSignature } from 'next/font/google'; // Using Inter as a clean sans-serif
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import AuthGuard from '@/components/AuthGuard';

const fontSans = FontSans({
  subsets: ['latin'],
  variable: '--font-sans',
});

const fontCeltic = FontCeltic({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-celtic',
});

const fontSignature = FontSignature({
  subsets: ['latin'],
  variable: '--font-signature',
});


export const metadata: Metadata = {
  title: {
    default: 'Coruja Mística | Interpretação de Tarô, Cartas e Sonhos',
    template: '%s | Coruja Mística',
  },
  description: 'Desvende o significado das suas cartas de tarô e dos seus sonhos. Obtenha interpretação de leituras de Tarô, Baralho Cigano e mais, com a ajuda de inteligência artificial.',
  keywords: ['tarot', 'tarô', 'interpretação de tarô', 'significado dos sonhos', 'leitura de cartas', 'baralho cigano', 'cartomancia', 'oráculo', 'sonhos', 'cartas', 'significado', 'interpretação'],
  openGraph: {
    title: 'Coruja Mística | Interpretação de Tarô, Cartas e Sonhos',
    description: 'Desvende o significado das suas cartas de tarô e dos seus sonhos.',
    siteName: 'Coruja Mística',
    locale: 'pt_BR',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
       <head>
       <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5881697950245246"
     crossOrigin="anonymous"></script>
      </head>
      <body
        className={cn(
          'min-h-screen bg-background font-sans antialiased',
          fontSans.variable,
          fontCeltic.variable,
          fontSignature.variable
        )}
      >
        <LanguageProvider>
          <AuthProvider>
            <AuthGuard>
              {children}
            </AuthGuard>
            <Toaster />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
