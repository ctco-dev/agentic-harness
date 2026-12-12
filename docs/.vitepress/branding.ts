/**
 * Centralized company / training site branding configuration.
 * Edit this file (and docs/.vitepress/theme/branding.css) to customize
 * the site title, logo, colors, repository links, and footer for your organization.
 */
export const branding = {
  siteTitle: "Agentic Harness Engineering",
  siteDescription:
    "2-day workshop on designing the environments, state, verification, and control systems that make AI coding agents reliable.",
  repoUrl: "https://github.com/ctco-dev/agentic-harness",
  repoBranch: "main",
  basePath: process.env.DOCS_BASE_PATH || "/agentic-harness/",
  // Replace with a path like '/logo.svg' (placed in docs/public/logo.svg) or an inline SVG data URI.
  brandLogo:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23D95C41" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12.1" y1="11.9" x2="18.9" y2="8.2" /><line x1="12.1" y1="12.1" x2="20.3" y2="12.9" /><line x1="12.2" y1="12.4" x2="16.6" y2="19.1" /><line x1="11.8" y1="12.4" x2="7.3" y2="19.2" /><line x1="11.9" y1="12.1" x2="3.7" y2="13.3" /><line x1="11.8" y1="11.7" x2="7.8" y2="4.4" /></svg>',
  footer: {
    message:
      'Lectures 01–12 adapted from <a href="https://github.com/walkinglabs/learn-harness-engineering" target="_blank" rel="noopener noreferrer">WalkingLabs</a> (MIT License).',
    copyright: "Internal Training Materials — Agentic Harness Engineering",
  },
} as const;
