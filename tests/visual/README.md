# Visual regression tests

Snapshots of `/` and `/login` at 360, 375, 414, and 768 px to catch layout regressions.

## Run

```bash
# First time only: install browsers
bunx playwright install chromium

# Run against the local dev server (auto-started)
bun run test:visual

# Update baselines after intentional UI changes
bun run test:visual:update

# Run against a deployed preview
PLAYWRIGHT_BASE_URL=https://your-preview.lovable.app bun run test:visual
```

Baselines are stored next to the spec under `pages.spec.ts-snapshots/`.
Commit baselines so CI can diff against them. The tests also assert no
horizontal overflow at any breakpoint.