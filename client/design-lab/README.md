
# Design lab

Throwaway prototype: the current UI next to three redesigns, on mocked data. Not part of the production client.

```sh
cd client && npm ci
cd design-lab && npm ci && npm run build
```

Then open `client/design-lab/dist/design-lab.html` in a browser.

Type check: `npx tsc --noEmit -p design-lab/tsconfig.json` (from `client/`). CI does not check the lab's types.
