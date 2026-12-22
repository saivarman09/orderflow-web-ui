import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the Vite server forwards API calls to the two services.
// In AWS, the load balancer does the same routing by URL path.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/catalog': 'http://localhost:8081',
      '/api/orders': 'http://localhost:8080'
    }
  },
  test: { environment: 'node' }
});
