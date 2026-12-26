import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// 只有在部署地址已知时才发布绝对网址，避免把占位域名提交给搜索引擎。
function sitemap(mode: string): Plugin {
  return {
    name: 'site-map',
    apply: 'build',
    generateBundle() {
      const env = loadEnv(mode, '.', ['VITE_SITE_URL', 'CF_PAGES_URL']);
      const address = env.VITE_SITE_URL || env.CF_PAGES_URL;
      if (!address) return;
      const site = new URL(address);
      if (!['https:', 'http:'].includes(site.protocol)) throw new Error('请提供 HTTP(S) 站点地址');
      // Pages 在构建时可能给出带提交前缀的地址。站点地图应指向对外公布的稳定域名。
      if (!env.VITE_SITE_URL && site.hostname.endsWith('.1258cloop.pages.dev')) {
        site.hostname = '1258cloop.pages.dev';
      }
      const paths = ['/', '/calculator', '/disclaimer'];
      const items = paths.map(path => '<url><loc>' + site.origin + path + '</loc></url>');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          items.join('\n') + '\n</urlset>\n'
      });
    }
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), sitemap(mode)]
}));
