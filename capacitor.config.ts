import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Identificador próprio do aplicativo; substitui o padrão do Ionic.
  appId: 'com.igoroliveira.dustinthewind',
  appName: 'DustInTheWind',
  webDir: 'www',
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'DARK',
      backgroundColor: '#ffffffff'
    }
  }
};

export default config;
