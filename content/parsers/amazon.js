(function (global) {
  const RETAILER = 'Amazon';
  const HOSTS = ['www.amazon.com', 'amazon.com', 'smile.amazon.com'];

  function parse() {
    // Amazon needs golf-only filtering (department check + club-type detection).
    // Stubbed until v2 — return as not-detected.
    return {
      isProductPage: false,
      retailer: RETAILER,
      notImplemented: true
    };
  }

  for (const h of HOSTS) global.__golfGearParsers[h] = parse;
})(typeof window !== 'undefined' ? window : self);
