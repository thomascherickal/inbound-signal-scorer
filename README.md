
## Install as an app

This app is a Progressive Web App. Open it in Chrome, Edge or Samsung Internet and choose **Install app** from the address bar or menu, or in Safari on iPhone and iPad tap **Share → Add to Home Screen**. After the first visit it also opens offline.

It is listed in the [PWA App Store](https://thomascherickal.github.io/PWA-App-Store/) with all of Thomas Cherickal's apps.

## How it is built

The page is plain HTML and CSS plus classic scripts, with no build step. Scoring tables live in `data/*.json` and are fetched when the page opens, so serve it over HTTP (for example `npx http-server`) rather than opening the file directly. The service worker caches the data files for offline use.

```mermaid
flowchart LR
  A[index.html] --> B[js/core: state, boot, toast]
  B -->|fetch| C[(data/*.json)]
  A --> D[js/score: scoring and priority actions]
  A --> E[js/copilot: roles, posts, calendar]
  A --> F[js/screens: pillars, dashboard, actions, history]
  A --> G[js/report: print views]
  style A fill:#c9a84c,color:#000
  style C fill:#1f4e5f,color:#fff
  style B fill:#3b3b58,color:#fff
  style D fill:#3b3b58,color:#fff
  style E fill:#3b3b58,color:#fff
  style F fill:#3b3b58,color:#fff
  style G fill:#3b3b58,color:#fff
```

Every code file stays at 100 lines or fewer (`npm run check:lines`).

## Develop

```bash
npm ci
npm test                 # all tests
npm run test:coverage    # fails below 100% statements, branches or functions
npm run check:lines      # fails when a code file passes 100 lines
```

The earlier one-off scripts `update_database.js` and `test_scorer.js` are kept as text under `archive/`.
