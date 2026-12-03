// Meta Pixel helper. Pixel ID comes from VITE_META_PIXEL_ID (never hardcoded).
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID

let lastPageViewKey = null

/** Loads the official Meta Pixel base code and calls fbq('init'). Idempotent (StrictMode-safe). */
export function initMetaPixel() {
  if (typeof window === 'undefined' || !PIXEL_ID) {
    if (import.meta.env.DEV && !PIXEL_ID) {
      console.warn('[MetaPixel] VITE_META_PIXEL_ID is not set; pixel disabled.')
    }
    return
  }
  if (window.__metaPixelInitialized) return
  window.__metaPixelInitialized = true

  /* eslint-disable */
  ;(function (f, b, e, v, n, t, s) {
    if (f.fbq) return
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments)
    }
    if (!f._fbq) f._fbq = n
    n.push = n
    n.loaded = true
    n.version = '2.0'
    n.queue = []
    t = b.createElement(e)
    t.async = true
    t.src = v
    s = b.getElementsByTagName(e)[0]
    s.parentNode.insertBefore(t, s)
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js')
  /* eslint-enable */

  window.fbq('init', PIXEL_ID)
}

/** Standard event, e.g. trackEvent('Lead'), trackEvent('Purchase', { value: 100, currency: 'EGP' }). */
export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || !PIXEL_ID || typeof window.fbq !== 'function') return
  window.fbq('track', eventName, params)
}

/** Custom (non-standard) event. */
export function trackCustomEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || !PIXEL_ID || typeof window.fbq !== 'function') return
  window.fbq('trackCustom', eventName, params)
}

/** Tracks PageView once per distinct URL (dedupes StrictMode double effects). */
export function trackPageView() {
  if (typeof window === 'undefined') return
  const key = window.location.pathname + window.location.search + window.location.hash
  if (key === lastPageViewKey) return
  lastPageViewKey = key
  trackEvent('PageView')
}

