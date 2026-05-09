(function (global) {
  function query(product) {
    const parts = [product.brand, product.model, product.clubType].filter(Boolean);
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  function enc(s) { return encodeURIComponent(s); }

  function buildSearchUrls(product) {
    const q = query(product);
    if (!q) return [];

    return [
      {
        id: 'youtube-review',
        label: 'YouTube — Reviews',
        description: 'Long-form video reviews',
        url: `https://www.youtube.com/results?search_query=${enc(q + ' review')}`,
        free: true
      },
      {
        id: 'youtube-test',
        label: 'YouTube — Launch Monitor Tests',
        description: 'Numbers and ball-flight data',
        url: `https://www.youtube.com/results?search_query=${enc(q + ' launch monitor test')}`,
        free: true
      },
      {
        id: 'mygolfspy',
        label: 'MyGolfSpy',
        description: 'Independent equipment testing',
        url: `https://mygolfspy.com/?s=${enc(q)}`,
        free: true
      },
      {
        id: 'golfwrx',
        label: 'GolfWRX Forums',
        description: 'Owner discussion threads',
        url: `https://www.golfwrx.com/?s=${enc(q)}`,
        free: true
      },
      {
        id: 'reddit-golf',
        label: 'r/golf',
        description: 'Real-world player opinions',
        url: `https://www.reddit.com/r/golf/search/?q=${enc(q)}&restrict_sr=1`,
        free: true
      },
      {
        id: 'price-compare',
        label: 'Compare Prices Across Retailers',
        description: 'See lowest live price',
        url: null,
        free: false
      },
      {
        id: 'price-history',
        label: 'Price History & Drop Alerts',
        description: 'Track resale and street pricing',
        url: null,
        free: false
      },
      {
        id: 'spec-compare',
        label: 'Side-by-Side Spec Compare',
        description: 'Lofts, lies, swing weights',
        url: null,
        free: false
      }
    ];
  }

  global.buildSearchUrls = buildSearchUrls;
})(typeof window !== 'undefined' ? window : self);
