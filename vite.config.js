import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Plugin para sincronización bidireccional en tiempo real entre navegador y OBS
function vtuberSyncPlugin() {
  return {
    name: 'vtuber-sync-plugin',
    configureServer(server) {
      server.ws.on('vtuber:client-state', (data) => {
        // Reenvía el estado (volumen de micrófono, boca abierta, expresiones, etc.) a todos los clientes conectados, incluyendo OBS
        server.ws.send('vtuber:server-sync', data);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), vtuberSyncPlugin()],
})
