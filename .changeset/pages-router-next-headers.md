---
'@clerk/nextjs': patch
---

Pages Router apps no longer ship Next.js' `next/headers` code in the JavaScript that every page loads. `<ClerkProvider>` now loads the App Router cache invalidation action only when it is needed.
