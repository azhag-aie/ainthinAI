# #0001 GitHub Pages nextjs.yml ran actions/configure-pages@v5 with static_site_generator: next, generating CommonJS next.config.js incompatible with package.json type:module.

- 2026-12-13T08:00:22Z `issue`: GitHub Pages nextjs.yml ran actions/configure-pages@v5 with static_site_generator: next, generating CommonJS next.config.js incompatible with package.json type:module. [.github/workflows/nextjs.yml:56]
- 2026-12-13T08:02:38Z `fix`: Removed .github/workflows/nextjs.yml; kept .github/workflows/deploy-pages.yml which builds Next.js static export using next.config.ts without generating CommonJS next.config.js. [.github/workflows/deploy-pages.yml]
