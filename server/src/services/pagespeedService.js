const axios = require('axios');

const getPageSpeedData = async (url) => {
  try {
    const apiKey = process.env.PAGESPEED_API_KEY;
    const strategy = 'mobile'; // Analyze mobile performance first 
    
    let apiUrl = `https://wwwpagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=${strategy}`;
    if (apiKey) apiUrl += `&key=${apiKey}`;
    
    const response = await axios.get(apiUrl);
    const data = response.data;
    
    const lighthouseResult = data.lighthouseResult;
    const audits = lighthouseResult.audits;
    
    return {
      performanceScore: lighthouseResult.categories.performance.score * 100,
      lcp: audits['largest-contentful-paint'].numericValue,
      fid: audits['max-potential-fid'] ? audits['max-potential-fid'].numericValue : null,
      cls: audits['cumulative-layout-shift'].numericValue,
      fcp: audits['first-contentful-paint'].numericValue,
      tti: audits['interactive'].numericValue,
      speedIndex: audits['speed-index'].numericValue,
    };
  } catch (error) {
    console.error('PageSpeed API Error:', error.message);
    // Return graceful fallback data if API fails or rate limits
    return {
      performanceScore: null,
      lcp: null,
      fid: null,
      cls: null,
      error: 'Could not fetch PageSpeed data'
    };
  }
};

module.exports = { getPageSpeedData };
