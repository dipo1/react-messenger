import react from '@vitejs/plugin-react';
import {defineConfig} from 'vitest/config';

export default defineConfig({
    // Relative, so that the build also works from a folder such as GitHub Pages.
    base: './',
    plugins: [react()],
    test: {
        environment: 'jsdom',
        restoreMocks: true
    }
});
