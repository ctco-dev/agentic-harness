/// <reference types="node" />
import path from "node:path";
import { defineConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";
import { branding } from "./branding";

const day1Lectures = [
  { text: "01. Why Capable Agents Still Fail", link: "/lecture-01-why-capable-agents-still-fail/" },
  { text: "02. What a Harness Actually Is", link: "/lecture-02-what-a-harness-actually-is/" },
  { text: "03. Repository as System of Record", link: "/lecture-03-why-the-repository-must-become-the-system-of-record/" },
  { text: "04. Why One Giant Instruction File Fails", link: "/lecture-04-why-one-giant-instruction-file-fails/" },
  { text: "05. Long-Running Tasks & Continuity", link: "/lecture-05-why-long-running-tasks-lose-continuity/" },
  { text: "06. Initialization Needs Its Own Phase", link: "/lecture-06-why-initialization-needs-its-own-phase/" },
];

const day2Lectures = [
  { text: "07. Agents Overreach & Under-Finish", link: "/lecture-07-why-agents-overreach-and-under-finish/" },
  { text: "08. Feature Lists as Harness Primitives", link: "/lecture-08-why-feature-lists-are-harness-primitives/" },
  { text: "09. Declaring Victory Too Early", link: "/lecture-09-why-agents-declare-victory-too-early/" },
  { text: "10. End-to-End Testing Changes Results", link: "/lecture-10-why-end-to-end-testing-changes-results/" },
  { text: "11. Observability Inside the Harness", link: "/lecture-11-why-observability-belongs-inside-the-harness/" },
  { text: "12. Leave a Clean State Every Session", link: "/lecture-12-why-every-session-must-leave-a-clean-state/" },
];

const labItems = [
  { text: "Labs Overview", link: "/labs/" },
  { text: "00. Setup & First Run", link: "/labs/00-setup/" },
  { text: "01. Prompt-Only vs Harness", link: "/labs/01-prompt-only-vs-harness/" },
  { text: "02. Permissions", link: "/labs/02-permissions/" },
  { text: "03. Hooks", link: "/labs/03-hooks/" },
  { text: "04. Skills", link: "/labs/04-skills/" },
  { text: "05. Subagents", link: "/labs/05-subagents/" },
  { text: "06. Resume from State", link: "/labs/06-resume-from-state/" },
  { text: "07. MCP Overhead", link: "/labs/07-mcp-overhead/" },
  { text: "99. Red-Team Sandbox (Capstone)", link: "/labs/99-sandbox/" },
];

const sharedSidebar = [
  { text: "Course Overview", items: [{ text: "Home & 2-Day Schedule", link: "/" }] },
  { text: "Day 1 — Foundations", collapsed: false, items: day1Lectures },
  { text: "Day 2 — Control & Verification", collapsed: false, items: day2Lectures },
  { text: "Hands-on Labs", collapsed: false, items: labItems },
];

/**
 * Rewrites native GitHub-friendly relative links inside `labs/` markdown files
 * so `labs/` stays a single source of truth with zero duplicated files and zero dead links.
 */
function rewriteLabsLinksPlugin(md: any) {
  md.core.ruler.after("inline", "rewrite-labs-links", (state: any) => {
    const relPath = String(state.env?.relativePath ?? "").replace(/\\/g, "/");
    if (!relPath.startsWith("labs/")) return;

    const currentDir = path.posix.dirname(relPath);

    for (const token of state.tokens) {
      if (token.type !== "inline" || !Array.isArray(token.children)) continue;
      for (const child of token.children) {
        if (child.type !== "link_open") continue;
        const href = child.attrGet("href");
        if (!href || /^(https?:|mailto:|#)/.test(href)) continue;

        // 1. ./NN-lab/README.md -> ./NN-lab/
        const readmeMatch = href.match(/^\.\/([^/]+)\/README\.md(#.*)?$/);
        if (readmeMatch) {
          child.attrSet("href", `./${readmeMatch[1]}/${readmeMatch[2] ?? ""}`);
          continue;
        }

        // 2. Links to non-rendered lab artifacts (solution/, _shared/) -> GitHub repo
        if (/^\.\/(solution|_shared)\//.test(href)) {
          const cleanTarget = href.replace(/^\.\//, "");
          const repoRelPath = path.posix.join(currentDir, cleanTarget);
          const kind = cleanTarget.endsWith("/") ? "tree" : "blob";
          child.attrSet(
            "href",
            `${branding.repoUrl}/${kind}/${branding.repoBranch}/${repoRelPath}`
          );
          child.attrSet("target", "_blank");
          child.attrSet("rel", "noopener noreferrer");
        }
      }
    }
  });
}

export default withMermaid(
  defineConfig({
    srcDir: "..",
    base: branding.basePath,
    title: branding.siteTitle,
    description: branding.siteDescription,
    lang: "en-US",
    cleanUrls: true,
    ignoreDeadLinks: false,

    rewrites: {
      "docs/index.md": "index.md",
      "docs/:lecture/index.md": ":lecture/index.md",
      "labs/README.md": "labs/index.md",
      "labs/:lab/README.md": "labs/:lab/index.md",
    },

    srcExclude: [
      "README.md",
      "STATUS.md",
      "goal.md",
      "THIRD_PARTY_NOTICES.md",
      "LICENSE",
      "docs/**/code/**",
      "labs/_shared/**",
      "labs/*/workspace/**",
      "labs/*/variants/**",
      "labs/*/solution/**",
      "labs/*/checks/**",
      "labs/*/after-commit/**",
      ".claude/**",
      ".github/**",
      "node_modules/**",
    ],

    head: [["link", { rel: "icon", type: "image/svg+xml", href: branding.brandLogo }]],

    vite: {
      optimizeDeps: {
        include: ["mermaid", "fastdom"],
      },
    },

    markdown: {
      theme: {
        light: "github-light",
        dark: "github-dark",
      },
      config(md) {
        rewriteLabsLinksPlugin(md);
      },
    },

    mermaid: {
      theme: "base",
      themeVariables: {
        primaryColor: "#F4F3EE",
        primaryBorderColor: "#D1D1D1",
        primaryTextColor: "#1A1A1A",
        lineColor: "#B3B3B3",
        fontFamily: "Inter, sans-serif",
        fontSize: "18px",
      },
      flowchart: {
        nodeSpacing: 40,
        rankSpacing: 56,
        padding: 12,
      },
    },

    themeConfig: {
      logo: branding.brandLogo,
      search: {
        provider: "local",
      },
      nav: [
        { text: "Overview", link: "/", activeMatch: "^/$" },
        {
          text: "Lectures",
          link: "/lecture-01-why-capable-agents-still-fail/",
          activeMatch: "^/lecture-",
        },
        { text: "Labs", link: "/labs/", activeMatch: "^/labs/" },
        {
          text: "Martin Fowler ↗",
          link: "https://martinfowler.com/articles/harness-engineering.html",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      ],
      sidebar: sharedSidebar,
      outline: {
        level: [2, 3],
        label: "On this page",
      },
      footer: branding.footer,
      socialLinks: [{ icon: "github", link: branding.repoUrl }],
    },
  })
);
