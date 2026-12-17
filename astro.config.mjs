import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
export default defineConfig({site:'https://drfranzmaier.com.br',integrations:[react()],build:{format:'file'},compressHTML:false});