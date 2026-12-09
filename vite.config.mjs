import { defineConfig, loadEnv } from 'vite';
export default defineConfig(({ command, mode }) => {
  const key = (process.env.VITE_OPENAI_API_KEY || loadEnv(mode, process.cwd(), 'VITE_').VITE_OPENAI_API_KEY || '').trim();
  if (command === 'build' && key) {
    throw new Error('Build blocked: remove VITE_OPENAI_API_KEY before building. Never publish a browser bundle that contains a real key.');
  }
  return {};
});
