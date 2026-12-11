import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

function serveExternalTvVideos(): Plugin {
  return {
    name: 'serve-external-tv-videos',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url && (req.url.includes('.mp4') || req.url.includes('/video/'))) {
          const rawFilename = req.url.split('?')[0].split('/').pop() || ''
          const filename = decodeURIComponent(rawFilename)
          const cleanName = filename.replace(/\.mp4$/i, '')
          const currentDir = import.meta.dirname || process.cwd()
          const candidates = [
            path.join(currentDir, '..', 'videos_para_tv', 'pantalla_1_timeline', filename),
            path.join(currentDir, '..', 'videos_para_tv', 'pantalla_1_timeline', `${cleanName}.mp4`),
            path.join(currentDir, '..', 'videos_para_tv', 'pantalla_1_timeline', 'sobrebatalladearica.mp4'),
            path.join(currentDir, '..', 'videos_para_tv', 'pantalla_1_timeline', 'batalla_arica.mp4'),
            path.join(currentDir, '..', '..', 'Interactivo', 'Linea_de_Tiempo', filename),
            path.join(currentDir, '..', '..', 'Interactivo', 'Linea_de_Tiempo', `${cleanName}.mp4`),
            path.join(currentDir, '..', '..', 'Interactivo', 'Linea_de_Tiempo', 'sobrebatalladearica.mp4'),
          ]
          for (const cand of candidates) {
            if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
              const stat = fs.statSync(cand)
              const range = req.headers.range
              if (range) {
                const parts = range.replace(/bytes=/, '').split('-')
                const start = parseInt(parts[0], 10)
                const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1
                const chunksize = end - start + 1
                const file = fs.createReadStream(cand, { start, end })
                res.writeHead(206, {
                  'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                  'Accept-Ranges': 'bytes',
                  'Content-Length': chunksize,
                  'Content-Type': 'video/mp4',
                })
                file.pipe(res)
                return
              }
              res.writeHead(200, {
                'Content-Length': stat.size,
                'Content-Type': 'video/mp4',
                'Accept-Ranges': 'bytes',
              })
              fs.createReadStream(cand).pipe(res)
              return
            }
          }
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveExternalTvVideos()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
  server: {
    port: 5181, 
    strictPort: true,
    host: true,
  },
})
