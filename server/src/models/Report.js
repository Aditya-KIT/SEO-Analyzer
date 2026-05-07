const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  url: {
    type: String,
    required: true,
  },
  overallScore: {
    type: Number,
    required: true,
  },
  seoScore: {
    type: Number,
    required: true,
  },
  performanceScore: {
    type: Number,
    required: true,
  },
  contentScore: {
    type: Number,
    required: true,
  },
  crawlData: {
    title: String,
    metaDescription: String,
    headings: Object,
    imagesCount: Number,
    linksCount: Number,
    brokenLinks: Array,
  },
  performanceData: {
    lcp: Number,
    fid: Number,
    cls: Number,
  },
  aiInsights: {
    criticalIssues: Array,
    warnings: Array,
    suggestions: Array,
    fixSnippets: Array,
    summary: String,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Report', reportSchema);
