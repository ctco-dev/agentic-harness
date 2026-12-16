/**
 * Centralized company / training site branding configuration.
 * Edit this file to customize the site title, repository links, and footer
 * for your organization.
 */
export const branding = {
  siteTitle: "Agentic Harness Engineering",
  siteDescription:
    "2-day workshop on designing the environments, state, verification, and control systems that make AI coding agents reliable.",
  repoUrl: "https://github.com/ctco-dev/agentic-harness",
  repoBranch: "main",
  basePath: process.env.DOCS_BASE_PATH || "/agentic-harness/",
  footer: {
    message:
      'Lectures 01–12 adapted from <a href="https://github.com/walkinglabs/learn-harness-engineering" target="_blank" rel="noopener noreferrer">WalkingLabs</a> (MIT License).',
    copyright: "Internal Training Materials — Agentic Harness Engineering",
  },
} as const;
