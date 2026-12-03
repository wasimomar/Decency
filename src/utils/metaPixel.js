// Meta Pixel helper. Pixel ID comes from VITE_META_PIXEL_ID (never hardcoded).
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID

// Module-level guards (survive re-renders and StrictMode double effects)
let pixelInitialized = false
let lastPageViewKey = null
let lastPageViewAt = 0

/** Loads the official Meta Pixel base code and calls fbq('init'). Idempotent (StrictMode-safe). */
export function initMetaPixel() {
  if (typeof window === 'undefined' || !PIXEL_ID) {
    if (import.meta.env.DEV && !PIXEL_ID) {
      console.warn('[MetaPixel] VITE_META_PIXEL_ID is not set; pixel disabled.')
    }
    return
  }
  // Module flag + window.fbq check (the latter also covers HMR / a base snippet pasted elsewhere)
  if (pixelInitialized || window.fbq?.__tagerInit) return
  pixelInitialized = true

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

  // fbevents.js can auto-fire PageView on history.pushState; we track manually, so disable it
  window.fbq.disablePushState = true
  window.fbq('init', PIXEL_ID) // NOTE: no automatic PageView here; trackPageView() is the only source
  window.fbq.__tagerInit = true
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

/**
 * Single entry point for PageView. Skips a repeat of the same URL (consecutive, or within
 * PAGEVIEW_DEDUPE_MS) so StrictMode / popstate+hashchange double triggers don't duplicate.
 */
export function trackPageView() {
  if (typeof window === 'undefined') return
  const key = window.location.pathname + window.location.search + window.location.hash
  const now = Date.now()
  // Same URL as the previous PageView is a duplicate in an SPA (stricter than a time window)
  if (key === lastPageViewKey) return
  lastPageViewKey = key
  lastPageViewAt = now
  trackEvent('PageView')
}

