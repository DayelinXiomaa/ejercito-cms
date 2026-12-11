import { db } from './db.mjs';

const tables = db.prepare("SELECT name, sql FROM sqlite_master WHERE type='table' AND name IN ('usuarios', 'sesiones')").all();
console.log('--- TABLES ---');
for (const t of tables) {
  console.log(`[${t.name}]:\n${t.sql}\n`);
}

console.log('--- USUARIOS DATA ---');
console.log(db.prepare("SELECT id, username, nombre, rol, substr(password_hash, 1, 15) || '...' as pass_hash, creado_en FROM usuarios").all());

console.log('--- SESIONES DATA ---');
console.log(db.prepare('SELECT id, usuario, pantalla, fecha_inicio, hora_inicio, fecha_fin, hora_fin, duracion, estado FROM sesiones LIMIT 5').all());
