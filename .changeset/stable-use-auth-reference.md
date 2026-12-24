---
'@clerk/react': patch
'@clerk/expo': patch
---

`useAuth()` now returns the same object between renders until one of its values changes. Hooks and context providers that depend on the whole object, such as `useMemo(..., [auth])`, no longer re-run on every render. The object still changes when the session token refreshes, because `sessionClaims` changes with it.
