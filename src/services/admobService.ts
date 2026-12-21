import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
  type BannerAdOptions,
} from '@capacitor-community/admob';

const ANDROID_BANNER_AD_UNIT_ID = 'ca-app-pub-9604445814487258/9757229531';
let initialized = false;

/** Manages native AdMob initialization and Dashboard banner display. */
export const admobService = {
  async initialize(): Promise<void> {
    if (!Capacitor.isNativePlatform() || initialized) return;
    try {
      await AdMob.initialize({
        initializeForTesting: import.meta.env.DEV,
      });
      initialized = true;
    } catch (err) {
      console.warn('[AdMob] Initialization skipped:', err);
    }
  },

  async showDashboardBanner(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await this.initialize();
      const options: BannerAdOptions = {
        adId: ANDROID_BANNER_AD_UNIT_ID,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: import.meta.env.DEV,
      };
      await AdMob.showBanner(options);
    } catch (err) {
      console.warn('[AdMob] Failed to show banner:', err);
    }
  },

  async hideBanner(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await AdMob.removeBanner();
    } catch {
      // Ignore if no banner is currently active
    }
  },
};
