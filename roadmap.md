# Pre-redesign cleanup
- [x] Add and verify three-position Night / Heritage Gold / Gallery Ivory settings with a remembered choice and Night default.
- [x] Remove Shop, Messages, Activity, and all related entry points until those features are ready.
- [x] Make display names editable and keep the profile name, initial, and photo consistent across screens.
- [x] Verify photo upload end-to-end, including visible success/failure feedback.
- [x] Give every icon-only control an accessible name and keep song rows keyboard-operable.
- [x] Make the account menu opaque and readable over album artwork.
- [x] Test the cleanup with a disposable account; do not upload a new store build while reviews are active.
- [x] Mock up Midnight Cyan, Heritage Gold, and Gallery Ivory side by side; saved as alkeplay-design-directions.png in Files.
- [x] Build and verify an interactive comparison page for the three design concepts without changing the app's current design.
- [x] Rename the first theme to Default, make About Alkebulan collapsible, and correct the footer wording to "family".
- [x] Fix opaque artwork hover overlays and invisible Create Account text in Heritage Gold and Gallery Ivory; verify both themes and unchanged Default on mobile and desktop.
- [x] Replace the browser favicon with the AlkePlay vinyl-record app icon, change the author label to AlkePlay, and remove the unused default Lovable social image.
- [x] Audit web and native metadata and manifests; replace platform-hosted share URLs with a 1200 × 630 AlkePlay preview on alkeplay.com and add AlkePlay web-install metadata.

# Apple build 8 catalogue and wording audit
- [x] Disable web purchases and subscription screens temporarily; make the full web catalogue available without a paid tier.
- [x] Remove visible Premium, upgrade, subscription, and price-related account wording from shared iPhone/iPad and web screens.
- [x] Run 13 platform tests and browser checks; confirm iOS targets iPhone/iPad and no tvOS target exists.
- [x] Verify the signed-in profile and playback on physical iPhone/iPad — owner played all 12 songs and checked the other features on their phone.

# Android release preparation
- [x] Hide native digital checkout and upgrade entry points; preserve browser payments (unit tests and simulated native browser checks).
- [x] Add authenticated account deletion and public deletion page; run handler tests and verify live unauthorized rejection.
- [x] Set com.alkeplay.app, version 1.0.0, target API 36, and complete Android scaffolding.
- [x] Repair privacy page and prepare truthful Google Play Data Safety/submission instructions.
- [x] Verify preview build and native policy behavior; document release blockers.
- [x] Verify account deletion end-to-end using a disposable signed-in account — signed up, deleted through the Profile dialog, re-login rejected with no session; avatar-folder storage cleanup not exercised (no avatar uploaded).
- [x] Build and sign the Android app bundle — app-release.aab generated for version 1.0.2, version code 5, on Dec 11, 2026.
- [x] Increase Android version code to 6 after Google Play rejected the duplicate code 5; retain version name 1.0.2 and verify the release test.
- [x] Rebuild and sign the Android bundle on the owner's computer using the existing upload key.
- [x] Upload app-release.aab to Google Play Console under Production → Create a new release, then send it for review.
- [x] Publish and verify live privacy/deletion URLs — alkeplay.com confirmed serving commit b14ffaa behind a neutral sign-in gate with no price, Premium, or subscription wording.

# Apple resubmission, build 8
- [x] Demo video re-recorded on build 8 and App Review notes updated; submitted for review.
- [x] Apple approved build 1.0 (8) on Dec 10, 2026 — submission a747f727-d096-417c-b22f-fe44a83445a2 is eligible for distribution.
- [x] Release the approved version in App Store Connect and confirm the public App Store listing — AlkePlay 1.0 is live and free in the US, UK, Canada, Australia, Japan, Brazil, India, Nigeria and South Africa as of Dec 10, 2026.
- [x] Declare EU Digital Services Act trader status in App Store Connect — submitted Dec 10, 2026, status "In Review".
- [x] Confirm the 27 EU storefronts switch to Available once Apple finishes reviewing the trader declaration — verified Dec 12, 2026: AlkePlay 1.0 is live and free in Germany, France, Ireland, the Netherlands, Spain, Italy, Portugal, Poland, Sweden, Finland, Denmark, Norway, and Switzerland.
- [ ] App Store search still does not surface "AlkePlay" for a new listing; re-check indexing in a few days.
- [ ] Declare trader status in Google Play Console at the account level before the Android release (due 1 February 2027).

# Captioned App Store screenshots
- [x] Prepare and inspect captioned player and library images at 1290 × 2796 pixels, RGB PNG, with full screens preserved.
- [ ] Prepare the matching lyrics image — waiting for a real simulator screenshot with lyrics expanded.

# iPhone icon replacement
- [x] Replace the iOS asset catalog icon with the supplied gold AlkePlay logo and match the favicon.
- [x] Upload and select iOS build 3 with the replacement icon.

# Apple Guideline 2.1(b) business-model response
- [x] Make all native songs and features free, hide remaining native Premium indicators, and prepare iOS build 4.

# New songs and album grouping
- [x] Correct Igbagbo mi's confirmed one-line lag; verify active-line scrolling during normal playback and forward/backward seeking on wide and phone-sized screens.
- [x] Add "Irorun" (opens Alkebulan) and "Igbagbo mi (My Faith)" with owner-supplied covers; remove "Better" and "Alkebulan Outro".
- [x] Group the Library by album with "Grace & Gravity" (working title) above "Alkebulan"; verify each album's play button starts and advances within that album.
- [ ] Confirm the final title for the new album currently labelled "Grace & Gravity".
- [x] Add scrolling lyrics for the two new songs — both have owner-supplied timings.

# iPhone 1.1 release
- [x] Raise the iOS build to version 1.1, build 9, in the Xcode project.
- [x] Archive build 9 from the owner's Mac — archive succeeded on Dec 13, 2026.
- [x] Upload 1.1 (9) and release it — "Ready for Distribution" on Dec 13, 2026; its two new songs and covers do not load on iPhone.
- [x] Pack the two new songs and covers inside the app (public/), with a test that every catalogue file is bundled.
- [ ] Owner's 1.1.1 (10) still shows the new songs missing — waiting on the owner to confirm their Mac has the bundled files (git pull was likely blocked by local Xcode changes), then rebuild as 1.1.1 build 11 and test on an iPhone before uploading.
- [ ] Re-check App Store search indexing for "AlkePlay".

# Arcade
- [x] Add a public Arcade menu entry and /arcade route for guests and signed-in listeners.
- [x] Add silent Brick Breaker, Connect Four, and Tic-Tac-Toe with touch, keyboard, and computer-opponent controls as appropriate.
- [x] Add an explicit music-start prompt and compact player that never covers the mobile game controls.
- [x] Run the game-rule tests and mobile browser checks for gameplay, music continuity, and navigation.

# Android 1.1.2 release
- [x] Raise Android version code to 7 and version name to 1.1.2 in the repository, with the release test updated.
- [x] Owner uploaded and submitted the 7 (1.1.2) bundle to Google Play Production on Dec 30, 2026 — quick checks running, then review.
- [ ] Confirm the 7 (1.1.2) release is approved and live, and that Irorun, Igbagbo mi, their covers, and Arcade work on a phone.

# Arcade next-level controls
- [x] Extend next-level, replay, and final-level controls to Connect Four and the cleared-stage games.
- [x] Test progression limits and check the controls in desktop and phone-sized previews using completed-stage fixtures; exercise actual Connect Four winning moves and computer replies.

# Arcade thumbstick controls
- [x] Add shared thumbstick to Maze Chase, Snake, Block Drop, and 2048 with safe release and keyboard support.
- [x] Test direction selection, holding, release, cancellation, and phone-sized layout.

# Majestic Press Pop and control choices
- [x] Add three selectable play styles and seven levels with replay/next-level controls.
- [x] Add thumbstick/slideable cross-pad choices to four movement games.
- [x] Test game rules, touch controls, and desktop/phone layouts.

# Arcade vibrations
- [x] Add opt-in Arcade vibrations with Gentle/Strong choices and a test control.
- [x] Add light action taps, medium impact bumps, loss pulses, and celebration patterns without vibrating on movement.
- [x] Test settings, feedback patterns, game integration, and desktop/phone layouts.

# Arcade board swipes
- [x] Add responsive directional swipes directly on Block Drop, Maze Chase, and Snake play areas.
- [x] Give Block Drop swipe left/right movement, swipe-up rotation, and held swipe-down soft drops while retaining its other controls.
- [x] Test live gesture response, release/cancellation, and desktop/phone layouts.
