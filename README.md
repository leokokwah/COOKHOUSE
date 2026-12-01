# Cookhouse Connect

A mobile-first React, Vite and Tailwind CSS prototype for mock cookhouse menus, dish voting, star ratings and feedback. It uses synthetic menus, votes and comments. Nutrition figures are illustrative estimates per serving. Votes and feedback are scoped to the selected camp and stored in the current browser via localStorage.

## Run locally

Requires Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite. To check the production output, run `npm run build` followed by `npm run preview`.

## GitHub Pages

Set the repository’s **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The workflow deploys the Vite build from pushes to `main` and can also be dispatched manually. Relative asset URLs support both a repository subpath and a root Pages site.
