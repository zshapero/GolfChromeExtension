(function (global) {
  const RETAILER = 'Golf Galaxy';
  const HOSTS = ['www.golfgalaxy.com', 'golfgalaxy.com'];

  function parse() {
    return {
      isProductPage: false,
      retailer: RETAILER,
      notImplemented: true
    };
  }

  for (const h of HOSTS) global.__golfGearParsers[h] = parse;
})(typeof window !== 'undefined' ? window : self);
