import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { defineConfig } from 'vite';

// ใช้ในเครื่องเท่านั้น: หน้า scene วาดภาพแล้วส่งมาให้บันทึกลงโปรเจกต์
const here = import.meta.dirname;
const places = { public: resolve(here, '../public'), walk: resolve(here, '../public/walk'), test: resolve(here, '.out') };

const save = {
  name: 'save-frames',
  configureServer(server) {
    server.middlewares.use('/save', (req, res) => {
      const [, place, file] = req.url.split('/');
      if (req.method !== 'POST' || !places[place] || !/^[\w-]+\.(webp|png|jpg)$/.test(file ?? '')) { res.statusCode = 400; return res.end('bad name'); }
      const parts = [];
      req.on('data', (part) => parts.push(part));
      req.on('end', () => {
        const path = join(places[place], file);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, Buffer.concat(parts));
        res.end('ok');
      });
    });
  },
};

export default defineConfig({ root: here, publicDir: resolve(here, '../public'), plugins: [save], server: { host: '127.0.0.1', port: 5199, strictPort: true, hmr: false, watch: { ignored: ['**/.out/**', '**/public/walk/**'] }, fs: { allow: [resolve(here, '..')] } } });
