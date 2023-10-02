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

      <main className='relative h-screen'>
        <Box className="container mx-auto flex gap-2 py-3">
          <h6 className='text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r text-blue-800'>Tourist Route Planning</h6>
        </Box>
        <Box className="w-100 h-[450px] relative before:absolute before:left-0 before:right-0 before:top-0 before:z-10 before:h-full before:w-full before:bg-gray-500 before:opacity-30">
          <img
            src={"/banner.jpg"}
            width={0}
            height={0}
            style={{ width: '100%', height: '100%' }}
            className='object-cover'
          />
        </Box>
        <Box className="-mt-10 absolute container left-1/2 -translate-x-1/2 -translate-y-1/5 px-10 z-50">
          <MapComponent />

          <Box className="flex flex-wrap items-center md:justify-between justify-center relative pt-3 pb-3 mt-10">
            <div className="w-full md:w-4/12 px-4 mx-auto text-center">
              <div className="text-sm font-semibold py-1">
                Copyright © <span id="get-current-year">2023</span><a href="" className="text-blueGray-500 hover:text-gray-800" target="_blank"> {" "}
                </a><a href="" className="text-blueGray-500 hover:text-blueGray-800" target="_blank">Tourist Routing Planning</a>.
              </div>
            </div>
          </Box>
        </Box>
      </main>
      <footer>
      </footer>
    </div>
  );
}
