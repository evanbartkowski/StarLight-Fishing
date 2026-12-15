import { defineConfig } from 'vite';
import { offlineBuild } from './scripts/offline-build.mjs';

const chunks = {
  rollupOptions: {
    output: {
      manualChunks(id) {
        if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
          return 'firebase';
        }
        if (id.includes('CustomVectorArt') || id.includes('CratePresentation')) {
          return 'vector-art';
        }
        if (id.includes('/src/data/') || id.includes('\\src\\data\\') || id.includes('/src/rendering/') || id.includes('\\src\\rendering\\')) {
          return 'game-world';
        }
      },
    },
  },
};

const legalRewrites = () => {
  const routes = { '/privacy-policy': '/privacy.html', '/privacy-policy/': '/privacy.html', '/terms-of-service': '/terms.html', '/terms-of-service/': '/terms.html' };
  const middleware = (req, _res, next) => { const clean = req.url?.split('?')[0]; if (clean && routes[clean]) req.url = routes[clean]; next(); };
  return { name: 'starlight-legal-rewrites', configureServer: s => { s.middlewares.use(middleware); }, configurePreviewServer: s => { s.middlewares.use(middleware); } };
};

const site = {
  plugins: [legalRewrites(), offlineBuild()],
  build: {...chunks,rollupOptions:{...chunks.rollupOptions,input:{main:'index.html',accountAction:'account-action.html'}}},
};

export default defineConfig(({ mode }) => {
  if (mode !== 'itch') return site;
  return {
    base: './',
    build: {
      ...chunks,
      outDir: 'dist-itch',
      emptyOutDir: true,
      sourcemap: false,
    },
    define: {
      'import.meta.env.VITE_ITCH': JSON.stringify('1'),
    },
  };
});
