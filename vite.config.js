import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { aiWorkflowPlugin } from './server/aiWorkflow.js';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  // aiWorkflowPlugin adds POST /api/generate-workflow to `npm run dev` and `npm run preview`.
  // The AI key stays on the server side; it is never bundled into the browser code.
  plugins: [react(), aiWorkflowPlugin(root)],
});
