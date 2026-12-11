import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'pe.mil.ejercito.armas',
  appName: 'Armas, Servicios y Galería de Comandantes Generales del Ejército y Jefes del Comando Conjunto de las FFAA del Perú',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true
  },
  android: {
    allowMixedContent: true
  }
};

export default config;
