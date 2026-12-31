# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.9.3] - 2026-12-31

### Added

- Productivity tab: cards with series and deltas, category cards with borders, and an activity grid with levels replacing the total chart; empty-today note for stored zero days (#167).

### Fixed

- Verify the license JWT before trusting the cached quota payload, and apply device binding to the verified payload (#168).

## [1.9.2] - 2026-12-03

### Added

- Registration form skips fields whose value already matches, starting with the residence address, so matching data no longer triggers a refetch (#162).
- Click-triggered profile switcher: the active profile name and chevron open the profile menu from the floating panel (#163).
- Manual refresh control on the panel corner reloads handlers and the panel position without reloading the page (#164).

### Fixed

- Keep deleted profiles deleted from the popup, config page, and JSON editor (#166).

## [1.9.1] - 2026-11-13

### Fixed

- Close the registration site modal when clearing state, so a blocked registration does not leave the form open (#160).

### Changed

- Move the config page brand into the full-height sidebar with the extension version, and keep the topbar in place when jumping to a section (#161).

## [1.9.0] - 2026-11-06

### Added

- Config page deep links: the active tab and section are kept in the URL (#143).
- Header search across config sections with keyboard navigation and deep links (#144).
- Static documentation site served at `/doc` (#145).
- Self-hosted enterprise install: CRX3 packaging, Linux policy scripts, and a Chrome update feed (#147).
- Registration form recap panel with an opt-in skrining handoff (#150).

### Changed

- Config page: search moved to the top bar, emoji replaced with Lucide icons, and the save button is shown only on editable tabs with a colour-coded status (#148).
- Skrining pinned fields now match exact `data-name` values; the pipe-delimited wildcard and `|number` filter are removed (#151).
- Dependency and security updates, including web-ext 10.8.0, vitest 5 and happy-dom 21 (#146, #152, #153).

### Fixed

- Mark the config editor dirty for value-list, keyword and position edits, and keep edits made during a save dirty (#154).
- Serialize profile and config writes across tabs with a Web Locks lock, re-reading inside the lock, so profile switches no longer move a write to another profile (#155).
- Keep skrining marker and exclude state live after toggling, and uncheck the radio a removed pin had filled (#156).
- Detect config conflicts against the last synced baseline and ask before overwriting or reloading (#157).
- Keep a single scroll container on the config page and fit the compact sidebar in narrow windows with 44px touch targets (#158).
- Report the Chrome ZIP instead of the CRX as the latest manual download (#149).

## [1.8.0] - 2026-10-05

### Added

- Configurable radio answers and excludes for skrining (#137).
- Manual trigger button for skrining radio fill (#136).

### Changed

- Not-checked list is now treated as a skip list: rows count toward the purchased quota without clicks, fills, or reloads (#135).
- Dropped the not-checked delay settings `automationDelay`, `itemDelay`, `reloadDelay` and `domTimeout` from the profile config (#135).
- The `skrining-form-not-checked` flag is deprecated and now only gates the handler (#135).

### Fixed

- Detect the new DOM done state so finished rows are no longer queued and completion is not claimed early (#134).
- Render the persisted view count on the share page (#140).

## [1.7.2] - 2026-09-26

### Fixed

- Show confirmation dialog before closing register form when flow panel is still opne (#123).
- Handle slow server and manual close in section 3 success model (#124).
- Stop counting already-filled dropdown on re-fill (#128).
- Prevent false completion claim in Zero-mode or Zero-mode (#130).
- Apply imported configuration to store and refresh all config UI (#131).

### Added

- Show extension version in config page, popup and JSON editor (#132).

## [1.7.1] - 2026-08-19

### Fixed

- Make section 4 in registration form resumable in-session (#122)
- Keep countdown text and progress bar in sync (#121)
- Trigger service completion when Zero Mode finishes on an uncheck item (#120)

## [1.7.0] - 2026-08-10

### Added

- Configurable default flash data template for Zen Mode and register form (#117)
- JSON config editor page for direct configuration editing (#116)
- Zero Mode unifying Zen mode and not-checked unchecking, with toggle-off and auto-reset automation (#115)
- Token refresh handler for share pages (#114)
- Token preset cards in token generator for faster token creation (#113)
- Registration form filling from flash data with per-section retry and attendance confirmation (#112)

### Fixed

- Register form handler state not resetting on register button trigger (#119)
- Resolve web-ext lint warnings for Firefox extension build (#111)

## [1.6.0] - 2026-06-23

### Added

- Store foundation with DandelionStore class for centralized storage abstraction (#82)
- Component decoupling with callback-based toggles and skriningform store integration (#84)
- Store migration from configuration.js and browser.storage to DandelionStore (#85)
- Store singleton refactor with dependency injection across all handlers (#91)
- JSDoc type hints for Store across all modules (#92)
- Respect input feature with config toggle and UI checkbox (#107)
- Ensure fill option for reliable second-pass form filling (#109)

### Changed

- Replace direct increment calls with skrining-events bus events (#86)
- Remove webextension-polyfill, use native browser API via build-time bridge (#108)

### Fixed

- Forward injected store to clearFlashData() in getFlashData() (#100)
- Handle profile switch errors with async handler and onSwitch callback (#101)
- Restore in-memory \_configCache in Store.getFullConfig() (#103)
- Move service completion trigger to Zen Mode alert OK button (#106)

## 1.5.2 - 2026-06-19

### Changed

- Improve performance by using timeout instead of setInterval (#74)

### Added

- Added confirm bottom to complate service after all form are done (#79)

## [1.5.1] - 2026-06-10

### Fixed

- Add expiry guard for flashing data (#76)

## [1.5.0] - 2026-06-07

### Added

- Global event bus and skrining-send handler for decoupled inter-module communication (#70)
- Temporary share link for generated tokens (#68)
- Flash data pinneds override via zen mode (#61)
- Option to silence info notifications (#71)
- Flash data toggle checkbox on configuration page (#62)
- Static changelog section on landing page (#73)
- PM2 ecosystem configuration for production deployment
- /health endpoint for server monitoring

### Changed

- Move post-fill logic to event-driven skrining-events handler (#72)
- Simplify popup by removing advanced form skrining fields (#66)
- Bump pnpm to v11 and update configuration (#69)
- Upgrade web-ext from 9.4.0 to 10.3.0

### Fixed

- cmpVer not handling nightly-YYYYMMDD version format (#65)
- Cache validation too short for some user cases (#64)
- Replace regex wildcard matching with split-based approach for performance (#63)
- Add /health endpoint to landing page endpoint list (#60)

## [1.4.0] - 2026-05-30

### Added

- Web-based JWT quota token generator with landing page and standalone TypeScript server (#46)
- PUBLIC_URL environment variable for production deployment behind tunnel (#49)
- Configurable control panel position (4 corners) with interactive settings selector (#52)
- Zen Mode Asist with configurable countdown timer, progress bar, and auto-fill on expiry (#54)
- Chrome nightly build support with date-stamped artifacts (#55)

### Changed

- Increase default daily quota limit (#50)
- Optimize development server with build caching, ETag/304 support, path traversal guard, and static file extension whitelist (#53)

## [1.3.0] - 2026-05-23

### Added

- Device binding for JWT tokens with device ID generation, wildcard version support, and auto-trim on paste (#42)
- Reactive agreement blocker via storage.onChanged with persetujuan configuration tab (#43)

### Changed

- Migrate builds to ESM format with native minification and shared rolldown configuration (#44)

### Fixed

- Support row-FRM id format in addition to rowfrm for structure 2 (#48)

## [1.2.0] - 2026-05-19

### Added

- Offline JWT token system with license routing and PRO UI (#41)
- Recursive form filling with processedKeys for dynamic SurveyJS items (#40)
- Duplicate profile feature in ProfileManager (#39)
- Daily limit enforcement and main.js async/await refactor (#38)

## [1.1.0] - 2026-05-17

### Added

- Weighted productivity system with chain validation, auto-adaptive chart, and popup-to-page navigation (#36)

### Fixed

- Support mobile dropdown overlay selector in fillDropdowns (#37)

### Security

- Migrate queue from localStorage to browser.storage.local (#35)

## [1.0.2] - 2026-05-11

### Added

- Full configuration page with vertical tab navigation and options_ui entry (#34)

### Fixed

- Use static-copy to prevent uncopied components in Firefox build (#33)

## [1.0.1] - 2026-05-11

### Added

- Firefox build pipeline with independent manifest, AMO signing, and cross-platform packaging (#32)

### Changed

- Configuration restructured per-handler with auto-migration from legacy flat format (#31)

## [1.0.0] - 2025-10-31

### Added

- Initial extension release
- Blur UI when task finishes
- Skip form from checklist
- Zen mode for focused entry form
- Collapsible configuration panel
- Debug information panel
- Export/import configuration
- Pinned dropdown and input support
- Scroll to bottom on completed fill form
- Modular configuration by handler
- Notification system
- Firefox support foundation
