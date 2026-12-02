import { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Trasporti Volontari',
    short_name: 'Trasporti',
    description: 'App gestionale per trasporti disabili e anziani',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f7f6',
    theme_color: '#1a73e8',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
