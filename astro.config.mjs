// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// 用户站点仓库（yoghurtpangttl.github.io）：根路径，base 留空
export default defineConfig({
  site: 'https://yoghurtpangttl.github.io',
  vite: {
    plugins: [tailwindcss()],
  },
});