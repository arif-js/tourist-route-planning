import { Roboto } from 'next/font/google'
import { AppProps } from 'next/app'; // Import AppProps from 'next/app'

import "../styles/globals.css"

const roboto = Roboto({
  weight: ['400', '500', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
})

function MyApp({ Component, pageProps }: AppProps) { // Use AppProps from 'next/app'
  return (
    <>
      <style jsx global>{`
        html {
          font-family: ${roboto.style.fontFamily};
        }
      `}</style>
      <Component {...pageProps} />
    </>
  )
}

export default MyApp;
