const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');

const generateInsights = async (crawlData, performanceData) => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not set. Returning mock AI insights.');
    return getMockInsights();
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const platform = crawlData.platform || 'Custom Coded';

    const prompt = `
    You are an expert SEO and Web Performance Analyst.
    Analyze the following website data and provide a strictly typed JSON response containing insights and exact fix suggestions.
    
    Platform Detected: ${platform}
    Identify the platform and adapt your analysis style accordingly:
    👉 If platform is "WordPress": Focus on plugins, themes, caching, SEO plugins. Suggest tools like caching plugins, image optimization. Highlight common WordPress issues.
    👉 If platform is "Shopify": Focus on product pages, conversion, checkout optimization.
    👉 If platform is "Custom Coded": provide best practices.
    👉 If platform is "Wix": Focus on limitations, performance, mobile optimization.
    
    Crawl Data Summary:
    ${JSON.stringify({
      title: crawlData.title,
      metaDescription: crawlData.metaDescription,
      h1: crawlData.headings?.h1?.slice(0, 3),
      wordCount: crawlData.wordCount,
      imagesCount: crawlData.imagesCount,
      missingAltText: crawlData.missingAltText,
      linksCount: crawlData.linksCount,
      platform: crawlData.platform
    }, null, 2)}
    
    Performance Data Summary:
    ${JSON.stringify({
      score: performanceData?.categories?.performance?.score || null,
      seoScore: performanceData?.categories?.seo?.score || null
    }, null, 2)}
    
    Return your response EXACTLY in this JSON format, with no markdown formatting or backticks around it:
    {
      "seoScore": <number 0-100>,
      "performanceScore": <number 0-100>,
      "contentScore": <number 0-100>,
      "overallScore": <number 0-100>,
      "improvements": [
        {
          "issue": "Issue title",
          "whyItMatters": "Why it matters",
          "fix": "Short fix suggestion",
          "priority": "High"
        }
      ],
      "premiumMessage": "Upgrade to premium to unlock full detailed report, AI fixes, Google Analytics insights, and PDF export."
    }
    
    CRITICAL INSTRUCTION: Return EXACTLY 3 or 4 of the MOST important high-priority improvements. Priority should be "High", "Medium", or "Low". Do not return more than 4 improvements.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean up potential markdown formatting
    const cleanedText = responseText.replace(/```json\n?|\n?```/g, '').trim();
    
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return getMockInsights();
  }
};

const getMockInsights = () => ({
  seoScore: 70,
  performanceScore: 65,
  contentScore: 80,
  overallScore: 72,
  improvements: [
    {
      issue: "Missing meta description",
      whyItMatters: "Meta descriptions are crucial for click-through rates from search engines.",
      fix: "Add a <meta name=\"description\" content=\"...\"> tag to your <head>.",
      priority: "High"
    },
    {
      issue: "Slow LCP time",
      whyItMatters: "Large Contentful Paint affects how fast your page feels to users.",
      fix: "Compress large images and use next-gen formats like WebP.",
      priority: "High"
    },
    {
      issue: "Missing alt tags on images",
      whyItMatters: "Alt tags are important for accessibility and image SEO.",
      fix: "Add descriptive alt=\"...\" attributes to all <img> tags.",
      priority: "Medium"
    }
  ],
  premiumMessage: "Upgrade to premium to unlock full detailed report, AI fixes, Google Analytics insights, and PDF export."
});

module.exports = { generateInsights };
