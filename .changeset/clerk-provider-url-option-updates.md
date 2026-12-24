---
'@clerk/clerk-js': patch
'@clerk/react': patch
---

Fix `<ClerkProvider>` options such as `afterSignOutUrl` and `signInUrl` keeping their first value after the initial load. When these props change, for example when switching between `/en` and `/sk` in a localized app, sign-out and other Clerk redirects now use the current value.
