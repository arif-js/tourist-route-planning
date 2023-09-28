import Head from 'next/head';
import MapComponent from '../components/MapComponent';
import { Box } from '@mui/material';
import Image from 'next/image'

export default function Home() {
  return (
    <div>
      <Head>
        <title>Tourist Route Planning</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className='main'>
        <Box className="header">
          <Image
            src="/logo.png"
            width={35}
            height={35}
            alt="logo"
          />
          <h2 className='pageTitle'>Tourist Route Planning</h2>
        </Box>
        <MapComponent />
      </main>

      <footer>

      </footer>
    </div>
  );
}
