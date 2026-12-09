import { mountChat } from './ui.js';
const key = import.meta.env.DEV ? (import.meta.env.VITE_OPENAI_API_KEY ?? '').trim() : '';
mountChat(document,{key});
