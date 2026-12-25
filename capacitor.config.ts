import type { CapacitorConfig } from '@capacitor/cli';

const liveUrl = process.env.AASHI_LIVE_URL?.trim();

const config: CapacitorConfig = {
  appId: 'com.aashish.aashi',
  appName: 'aashi',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    ...(liveUrl ? { url: liveUrl, cleartext: false } : {}),
    allowNavigation: [
      '*.vercel.app',
      '*.pages.dev',
      '*.github.io',
      '*.netlify.app',
      '*.web.app',
    ],
  },
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#22d3ee',
      sound: 'default',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
