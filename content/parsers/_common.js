(function (global) {
  const CLUB_TYPES = [
    { type: 'driver',      patterns: [/\bdrivers?\b/i] },
    { type: 'fairway wood',patterns: [/\bfairway(?:\s*wood)?s?\b/i, /\bfw\b/i] },
    { type: 'hybrid',      patterns: [/\bhybrids?\b/i, /\brescues?\b/i] },
    { type: 'iron',        patterns: [/\biron\s*sets?\b/i, /\birons?\b/i] },
    { type: 'wedge',       patterns: [/\bwedges?\b/i] },
    { type: 'putter',      patterns: [/\bputters?\b/i] },
    { type: 'wood',        patterns: [/\bwoods?\b/i] }
  ];

  // Order matters: longer, more specific brand names first.
  const BRANDS = [
    'Scotty Cameron', 'Wilson Staff', 'Tour Edge', 'Ben Hogan', 'Tommy Armour',
    'Top Flite', 'LAB Golf', 'L.A.B.', 'Sub 70', 'TaylorMade', 'Callaway',
    'Titleist', 'Mizuno', 'Cleveland', 'Odyssey', 'Bettinardi', 'Srixon',
    'Bridgestone', 'Honma', 'XXIO', 'Yonex', 'Cobra', 'Ping', 'PXG',
    'Wilson', 'Adams', 'Nike', 'Evnroll'
  ];

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function detectClubType(text) {
    if (!text) return null;
    for (const { type, patterns } of CLUB_TYPES) {
      if (patterns.some((p) => p.test(text))) return type;
    }
    return null;
  }

  function detectBrand(text) {
    if (!text) return null;
    for (const b of BRANDS) {
      const re = new RegExp('\\b' + escapeRegex(b) + '\\b', 'i');
      if (re.test(text)) return b;
    }
    return null;
  }

  function deriveModel(text, brand, clubType) {
    if (!text) return null;
    let m = text;
    if (brand) m = m.replace(new RegExp('\\b' + escapeRegex(brand) + '\\b', 'gi'), '');
    if (clubType) {
      m = m.replace(new RegExp('\\b' + escapeRegex(clubType) + 's?\\b', 'gi'), '');
      // also strip plural variants and "iron set"
      m = m.replace(/\biron\s*sets?\b/gi, '');
    }
    m = m.replace(/\s+/g, ' ').trim();
    m = m.replace(/^[\-–|,]+|[\-–|,]+$/g, '').trim();
    return m || null;
  }

  function getMeta(name) {
    const el =
      document.querySelector(`meta[property="${name}"]`) ||
      document.querySelector(`meta[name="${name}"]`);
    return el ? el.getAttribute('content') : null;
  }

  function getJsonLdProduct() {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const s of scripts) {
      try {
        const data = JSON.parse(s.textContent);
        const items = Array.isArray(data) ? data : [data];
        for (const item of items) {
          if (!item) continue;
          const t = item['@type'];
          const isProduct =
            t === 'Product' || (Array.isArray(t) && t.includes('Product'));
          if (isProduct) return item;
        }
      } catch (_) { /* ignore malformed */ }
    }
    return null;
  }

  global.__golfGearCommon = {
    detectClubType,
    detectBrand,
    deriveModel,
    getMeta,
    getJsonLdProduct,
    BRANDS,
    CLUB_TYPES
  };
  global.__golfGearParsers = global.__golfGearParsers || {};
})(typeof window !== 'undefined' ? window : self);
