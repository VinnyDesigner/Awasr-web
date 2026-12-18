// Capacitor-ready configuration for Android & iOS native packaging
const capacitorConfig = {
  appId: 'om.awasr.fieldgis',
  appName: 'AWASR Field GIS',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  plugins: {
    Geolocation: {
      enableHighAccuracy: true,
    },
    Camera: {
      presentationStyle: 'fullscreen',
      saveToGallery: false,
    },
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: '#161C30',
      showSpinner: false,
    },
  },
};

export default capacitorConfig;
