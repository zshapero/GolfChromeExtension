(function (global) {
  const RETAILER = 'PGA Tour Superstore';
  const HOSTS = ['www.pgatoursuperstore.com', 'pgatoursuperstore.com'];

  function parse() {
    return {
      isProductPage: false,
      retailer: RETAILER,
      notImplemented: true
    };
  }

  for (const h of HOSTS) global.__golfGearParsers[h] = parse;
})(typeof window !== 'undefined' ? window : self);
