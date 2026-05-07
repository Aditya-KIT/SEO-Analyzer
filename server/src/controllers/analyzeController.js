const { crawlWebsite } = require('../services/crawlerService');
const { getPageSpeedData } = require('../services/pagespeedService');
const { generateInsights } = require('../services/aiService');
// const Report = require('../models/Report'); // Mongoose model for later saving

const analyzeUrl = async (req, res, next) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ message: 'URL is required' });
    }

    // Step 1: Crawl Website
    console.log(`[1/3] Crawling ${url}...`);
    const crawlData = await crawlWebsite(url);

    // Step 2: PageSpeed Insights
    console.log(`[2/3] Fetching PageSpeed for ${url}...`);
    const performanceData = await getPageSpeedData(url);

    // Step 3: AI Insights (Gemini)
    console.log(`[3/3] Generating AI Insights for ${url}...`);
    const aiInsights = await generateInsights(crawlData, performanceData);

    const reportData = {
      url,
      crawlData,
      performanceData,
      aiInsights,
      scores: {
        seo: aiInsights.seoScore,
        performance: aiInsights.performanceScore,
        content: aiInsights.contentScore,
        overall: aiInsights.overallScore
      }
    };

    /* Optional: Save to db if user is authenticated
    if (req.user) {
      const report = new Report({
        user: req.user.id,
        url,
        ...reportData,
      });
      await report.save();
    }
    */

    res.status(200).json(reportData);
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeUrl };
