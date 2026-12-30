export const RECAPTCHA_ACTIONS = {
  shippingQuoteRequest: "shipping_quote_request",
  carrierOffer: "carrier_offer",
  acceptQuote: "accept_quote",
} as const;

export type RecaptchaAction =
  (typeof RECAPTCHA_ACTIONS)[keyof typeof RECAPTCHA_ACTIONS];
