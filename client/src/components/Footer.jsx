import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart2, Share2, GitBranch, ExternalLink, ArrowUpRight } from 'lucide-react';

const footerLinks = {
  Product: [
    { label: 'Analyze Website', to: '/analyze' },
    { label: 'View Report', to: '/report' },
  ],
  Company: [
    { label: 'About', to: '#' },
    { label: 'Blog', to: '#' },
  ],
  Legal: [
    { label: 'Privacy Policy', to: '#' },
    { label: 'Terms of Service', to: '#' },
  ],
};

const socials = [
  { icon: <Share2 size={18} />, href: '#', label: 'Share' },
  { icon: <GitBranch size={18} />, href: '#', label: 'GitHub' },
  { icon: <ExternalLink size={18} />, href: '#', label: 'Website' },
];

export default function Footer() {
  return (
    <footer className="footer" id="main-footer">
      <div className="footer__inner">
        {/* Brand Column */}
        <div className="footer__brand">
          <Link to="/" className="footer__logo" id="footer-logo-link">
            <span className="footer__logo-icon">
              <BarChart2 size={20} strokeWidth={2.5} />
            </span>
            <div>
              <span className="footer__site-name">Website Analyzer</span>
              <span className="footer__tagline">Grow your website</span>
            </div>
          </Link>
          <p className="footer__desc">
            AI-powered insights to boost your SEO, performance, and user experience — all in one place.
          </p>
          <div className="footer__socials">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="footer__social-link"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Link Columns */}
        {Object.entries(footerLinks).map(([group, links]) => (
          <div key={group} className="footer__col">
            <h4 className="footer__col-title">{group}</h4>
            <ul className="footer__col-list">
              {links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="footer__col-link">
                    {link.label}
                    <ArrowUpRight size={13} className="footer__col-link-icon" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom Bar */}
      <div className="footer__bottom">
        <p className="footer__copyright">
          © {new Date().getFullYear()} Website Analyzer. All rights reserved.
        </p>
        <p className="footer__made-with">
          Made with ❤️ to help websites grow
        </p>
      </div>
    </footer>
  );
}
