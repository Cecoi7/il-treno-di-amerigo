// Configurazione di Vite.
// Oltre alla build normale c'è un piccolo aiuto solo per lo sviluppo: la pagina può mandare
// le misure di prestazione (FPS, draw call...) a /__misure, e qui le salviamo in misure/ultima.json.
// Così il QA scrive PERFORMANCE.md con numeri veri presi dal gioco che gira.
import { defineConfig, type Plugin } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';

function raccogliMisure(): Plugin {
  return {
    name: 'raccogli-misure',
    apply: 'serve', // solo con "npm run dev", mai nella build del gioco
    configureServer(server) {
      server.middlewares.use('/__misure', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; res.end(); return; }
        let corpo = '';
        req.on('data', (pezzo) => { corpo += pezzo; });
        req.on('end', () => {
          mkdirSync('misure', { recursive: true });
          writeFileSync('misure/ultima.json', corpo);
          res.end('ok');
        });
      });
    },
  };
}

export default defineConfig({
  base: './', // percorsi relativi: serve per l'app desktop Tauri
  plugins: [raccogliMisure()],
  server: { port: 5173, strictPort: true },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
});
