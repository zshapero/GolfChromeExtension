(function (global) {
  const RETAILER = '2nd Swing';
  const HOSTS = ['www.2ndswing.com', '2ndswing.com'];

  const { detectClubType, detectBrand, deriveModel, getMeta, getJsonLdProduct } =
    global.__golfGearCommon;

  function isProductPage() {
    if (getJsonLdProduct()) return true;
    if (document.querySelector('[itemtype*="schema.org/Product"]')) return true;
    const ogType = getMeta('og:type');
    if (ogType && /product/i.test(ogType)) return true;
    if (document.querySelector('.product-info-main, .product-detail-main, .product-page')) {
      return true;
    }
    // 2nd Swing product URLs typically end in .html under category paths
    if (/\.html(\?|$)/.test(location.pathname) && document.querySelector('h1')) {
      // be conservative: require a price element too
      if (document.querySelector('[class*="price"]')) return true;
    }
    return false;
  }

  function getRawTitle() {
    const ld = getJsonLdProduct();
    if (ld && ld.name) return ld.name;

    const og = getMeta('og:title');
    if (og) return og;

    const h1 =
      document.querySelector('h1.product-title, h1.page-title, .product-info-main h1, h1');
    if (h1 && h1.textContent.trim()) return h1.textContent.trim();

    return document.title || '';
  }

  function getBrandHint() {
    const ld = getJsonLdProduct();
    if (ld) {
      if (typeof ld.brand === 'string') return ld.brand;
      if (ld.brand && ld.brand.name) return ld.brand.name;
    }
    return null;
  }

  function clean(title) {
    return title
      .replace(/\s*[\|\-–]\s*2nd\s*Swing.*$/i, '')
      .replace(/^\s*Used\s+/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function parse() {
    if (!isProductPage()) {
      return { isProductPage: false, retailer: RETAILER };
    }

    const fullName = clean(getRawTitle());
    if (!fullName) return { isProductPage: false, retailer: RETAILER };

    const clubType = detectClubType(fullName);
    const brand = getBrandHint() || detectBrand(fullName);
    const model = deriveModel(fullName, brand, clubType);

    return {
      isProductPage: true,
      retailer: RETAILER,
      brand,
      model,
      clubType,
      fullName
    };
  }

  for (const h of HOSTS) global.__golfGearParsers[h] = parse;
})(typeof window !== 'undefined' ? window : self);
