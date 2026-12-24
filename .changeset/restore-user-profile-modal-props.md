---
'@clerk/ui': patch
---

Fix custom pages missing from the `<UserButton />` profile modal when it reopens after connecting an external account. The reopened modal now also keeps the `appearance`, `additionalOAuthScopes` and `apiKeysProps` set through `userProfileProps`.
