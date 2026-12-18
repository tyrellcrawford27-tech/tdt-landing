# Safari 26 bar colour rules

iOS 26 Safari ignores `<meta name="theme-color">`. It tints the status bar and
the area around its floating bottom toolbar from:

- the `html`/`body` background colour, or
- any `position: fixed` / `sticky` box touching the top or bottom edge (it
  samples a few pixels in from the edge),

and it can keep an old colour after a client-side route change (iOS 26.2 also
shows a status-bar shadow after soft navigations; that one is WebKit's).

## The rules on this site

1. **One `--chrome-bg` per page family, fixed for that page.** Black on home,
   privacy, terms and the 404; cream `#FBF6F2` on `/apply`. It is set on
   `<html>` in the server HTML (`components/RootDocument.tsx`), before first
   paint, and `html, body` paint it (`app/globals.css`).
2. **Never change it after load.** No scroll listener, effect or overlay may
   set `html`/`body` background, `--chrome-bg`, or `theme-color`.
3. **Home and /apply are separate root layouts** (`app/(site)`,
   `app/(apply)`), so moving between them is always a full page load and
   Safari starts fresh. A new page joins the family whose colour it uses.
4. **No fixed/sticky element touching a screen edge may have a background
   other than `--chrome-bg` or a transparent rgba backdrop.** Inset anything
   else by `env(safe-area-inset-top|bottom)`.
5. **Overlays = an EMPTY rgba backdrop + a separate panel.** The backdrop
   holds nothing; the panel sits in its own layer (see the phone menu in
   `app/(site)/page.tsx`).
6. **Viewport:** `width=device-width, initial-scale=1, viewport-fit=cover`,
   no `maximum-scale`. On touch screens every input, select and textarea is
   at least 16px, or iOS zooms in on focus (`app/globals.css`).
7. Use `dvh`/`svh`, not `vh`, for full-height boxes.

`npm run test:safari` checks these.
