import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { handleJobMatchApiRequest } from './server/jobMatchApiHandler';
import { GEMINI_MODEL } from './server/config';

function jobMatchPlugin(): Plugin {
  return {
    name: 'job-match-api-plugin',
    configureServer(server) {
      console.log(`[JobMatch] Gemini Job Match Model: ${GEMINI_MODEL}`);
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/job-match')) {
          handleJobMatchApiRequest(req, res);
          return;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      console.log(`[JobMatch] Gemini Job Match Model: ${GEMINI_MODEL} (Preview)`);
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/job-match')) {
          handleJobMatchApiRequest(req, res);
          return;
        }
        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), jobMatchPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    include: ['@react-pdf/renderer', 'docx'],
  },
});
