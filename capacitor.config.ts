import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pantrypintar.app',
  appName: 'RASA',
  webDir: 'dist',
  backgroundColor: '#f7f5ef',
  plugins: {
    // Keeps the page clear of the status bar and gesture bar. LIGHT = dark icons on our light header.
    SystemBars: { insetsHandling: 'native', style: 'LIGHT' },
    // The plugin only fetches the Google token; the Firebase JS SDK does the actual sign-in.
    FirebaseAuthentication: { skipNativeAuth: true, providers: ['google.com'] },
  },
};

export default config;
