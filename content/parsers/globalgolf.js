(function (global) {
  const RETAILER = 'Global Golf';
  const HOSTS = ['www.globalgolf.com', 'globalgolf.com'];

  function parse() {
    return {
      isProductPage: false,
      retailer: RETAILER,
      notImplemented: true
    };
  }

  for (const h of HOSTS) global.__golfGearParsers[h] = parse;
})(typeof window !== 'undefined' ? window : self);
