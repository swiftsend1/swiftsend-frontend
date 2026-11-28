// Google Analytics 4 (gtag.js).
//
// Measurement ID `G-P0FHQNVQ11` (override with VITE_GA_MEASUREMENT_ID).
// Only loaded in production builds so local dev doesn't pollute reports.
// No personal data is ever sent — no email, names, or waitlist details.

const GA_ID = (
  import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-P0FHQNVQ11'
).trim();

const isProd = () => Boolean(import.meta.env.PROD);

/** Inject gtag.js and configure GA4. Safe to call once; no-op outside production. */
export const initAnalytics = () => {
  if (typeof window === 'undefined' || !GA_ID || !isProd()) return;
  if (window.__gaInitialized) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());
  // We send page_view manually on every SPA route change.
  window.gtag('config', GA_ID, { send_page_view: false });

  window.__gaInitialized = true;
};

/** Send a GA4 page_view for the current SPA route. */
export const trackPageView = (path) => {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
};

/** Send a custom GA4 event. Never pass personal data (email, names, etc.). */
export const trackEvent = (name, params = {}) => {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', name, params);
};

/** Waitlist signup — GA4 built-in lead event. No email/PII attached. */
export const trackWaitlistSignup = (extra = {}) => {
  trackEvent('generate_lead', { method: 'waitlist', ...extra });
};

export const GA_MEASUREMENT_ID = GA_ID;
