// Testserver voor schermafdrukken: zonder automatisch herladen, zodat lopende tests niet onderbroken worden.
import { defineConfig, mergeConfig } from 'vite';
import base from './vite.config';

export default mergeConfig(base, defineConfig({ server: { hmr: false, watch: { ignored: ['**/*'] } } }));
