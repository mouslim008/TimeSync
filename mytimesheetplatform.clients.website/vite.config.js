import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [plugin()],
    server: {
        port: 56556,
        allowedHosts: [
            '.ngrok-free.dev' // Unblocks any ngrok tunnel address you use
        ]
    },
});
