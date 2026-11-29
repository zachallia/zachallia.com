// Both values are public by design (they ship to the browser).
// Formspree form ID: formspree.io → your form → the part after /f/ in the endpoint.
// Turnstile site key: Cloudflare dashboard → Turnstile → the widget for zachallia.com.
// The Turnstile *secret* key goes in Formspree's CAPTCHA settings, never here.
export const FORMSPREE_ID: string = import.meta.env.VITE_FORMSPREE_ID ?? ''
export const TURNSTILE_SITE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? ''

export const LICENSING_ENABLED = Boolean(FORMSPREE_ID && TURNSTILE_SITE_KEY)
