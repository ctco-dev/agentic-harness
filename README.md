# Agentic Harness Engineering

Self-hosted training materials and hands-on labs for the 2-day **Agentic Harness Engineering** workshop.

- **Course Website (GitHub Pages):** [https://ctco-dev.github.io/agentic-harness/](https://ctco-dev.github.io/agentic-harness/)
- **Theory Lectures:** [`docs/`](./docs/) (Lectures 01–12 with code examples)
- **Hands-on Labs:** [`labs/`](./labs/README.md) (Labs 00–07 and Capstone Lab 99)

## Local Website Preview

```bash
npm install
npm run docs:dev
```

Build the production static site:

```bash
npm run docs:build
npm run docs:preview
```

## Running the Hands-on Labs

See [`labs/README.md`](./labs/README.md) for prerequisites and full lab instructions:

```bash
npm run labs:check-env
npm run labs:start -- 00
```

## License & Attribution

Lectures 01–12 and parts of the site theme code are adapted from [WalkingLabs' Learn Harness Engineering](https://github.com/walkinglabs/learn-harness-engineering) under the MIT License. The website uses the [VitePress Carbon](https://github.com/brenoepics/vitepress-carbon) theme (MIT License) and its bundled [Mona Sans](https://github.com/github/mona-sans) font (SIL Open Font License 1.1). See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for full copyright and provenance details.
