# Bonus Track 1 — Performance evidence

## Changes measured

- Route page modules are loaded with `React.lazy` and rendered within a
  `Suspense` fallback in `frontend/react-app/src/App.jsx`.
- Job search, filter, and sort results are memoized with `useMemo` in
  `frontend/react-app/src/pages/JobBoard.jsx`.
- Search input filtering is debounced with the documented
  `useDebouncedValue` hook.

## Production build comparison

Both measurements use `npm run build` in `frontend`, Vite 6.4.6, Node.js
24.15.0, and the same project dependencies. The baseline was commit `afce27c`
before the performance changes; the second measurement is the updated working
tree.

| Measurement | Before | After | Change |
| --- | ---: | ---: | ---: |
| Vite entry JavaScript chunk (minified) | 698.28 kB | 277.74 kB | 60.2% smaller |
| Vite entry JavaScript chunk (gzip) | 209.21 kB | 88.29 kB | 57.8% smaller |

After the change, page code is emitted in separate chunks, including
`Dashboard` (370.79 kB), `InteractiveBoard` (10.92 kB), and `JobBoard`
(6.87 kB). Route chunks load when their routes are visited. The Dashboard
chunk contains the chart dependency and is not included in the entry chunk
measurement above.

## Method and limitations

The command was `npm run build`; the figures are copied from Vite's production
build output. The percentages compare only the emitted entry chunk, not the
total bytes needed to render every route or a browser's real-world load time.
No network throttling or device benchmark is claimed. Re-run the production
build after future dependency or code changes and compare the emitted output.
