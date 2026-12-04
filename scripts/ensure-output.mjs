import { mkdir } from 'node:fs/promises';
await mkdir(new URL('../outputs/', import.meta.url), { recursive: true });
