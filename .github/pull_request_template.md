<!-- What changed, and why. A few lines is enough. -->

### Description

Replace emoji icons with inline SVG icons for consistency with the config page icons. This improves visual consistency and aligns with the design language used in the Dandelion application.

### Category

| Item               | Yes / No |
| ------------------ | -------- |
| Is this a bug fix? | No       |
| New feature?       | Yes      |
| Breaking change?   | No       |
| Fixes issue?       | No       |

### Testing

- All tests pass: `pnpm test` (1051 tests)
- Linting passes: `pnpm lint`
- Formatting passes: `pnpm format:check`
- Build passes: `pnpm build`
- Firefox verification passes: `pnpm verify:firefox`

### Changes

- Replace emoji `⚡` (Zen Mode) with SVG `bolt`.
- Replace emoji `🐞` (Debug Button) with SVG `bee`.
- Replace emoji `🙈` (Skip Button) with SVG `arrow-right`.
- Replace other emojis with corresponding SVG icons.

### Screenshot (if applicable)

[Insert screenshot if available]

### Additional Context

- SVG icons are inline and do not require additional files.
- No breaking changes or dependency updates.
- Improves visual consistency across the application.
