import type { AppProps } from 'next/app'
import Head from 'next/head'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { ViewerProvider } from '../components/ImageViewer'
import '../styles/index.css'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ViewerProvider>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#101010" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </Head>
      <a
        href="#main"
        className="mono fixed left-3 top-3 z-[60] -translate-y-20 bg-paper px-3 py-2 text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="min-h-[75vh] pt-[var(--header-h)]">
        <Component {...pageProps} />
      </main>
      <Footer />
    </ViewerProvider>
  )
}
