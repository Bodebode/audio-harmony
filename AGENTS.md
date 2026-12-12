# Architecture rules
- Manage listener appearance through ThemeContext and root data-theme tokens; persist only the theme locally so guests and accounts share the same device preference without backend writes.
- Keep legacy presentation colour compatibility in global CSS until those screens are migrated to semantic utilities; this lets theme switching cover existing screens without changing playback logic.
- Centralize native payment visibility in src/lib/platform.ts and block payment routes before mounting them, so native releases never initialize website checkout.
- Delete accounts through an authenticated Edge Function using the validated caller ID only; remove owned storage and associated application data before deleting the Auth user.
- Keep Android release signing credentials outside the repository and sign through Android Studio or local environment variables.
- Bind support submission inserts to the authenticated caller, allowing null user IDs only for unauthenticated guests, so supporters cannot attribute submissions to other accounts.
- Render owner-supplied lyrics without timestamps as manually scrollable text in LyricsDisplay; only use timed highlighting when actual cues are available, to avoid false synchronization.
- Keep supplied lyric cues in src/lib/lyrics.ts and derive the active line from live playback time; this keeps the timing tool and player consistent and handles backward seeks without stale highlighting.
- Apply owner-confirmed lyric alignment corrections per song without modifying captured cue data, and center lines using scroll-container-relative geometry so nested layouts cannot break automatic scrolling.