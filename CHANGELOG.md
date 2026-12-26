# v0.16.0 (Sat Dec 26 2026)

#### 🔒 Security

- The script reads its own tag through the document's prototype and accepts only a real script element, so `<img name="currentScript">` can no longer turn the panel on or change its options. When the running script cannot be read, any tag that looks like MetaScan's and says `data-auto-enable="false"` keeps it off; no other option is taken from such a tag.
- All remaining reads of the page's `document` go through the safe reader, and a test fails if a raw `document.<name>` appears in `src`.
- "Load preview" asks again when the page's image address changes.

#### 🐛 Bug Fix

- `enableOrDisable` no longer throws when `window.MetaScan` is not set.
- The panel recovers from a failed render when fresh data arrives.
- The Version link points to the npm page of the version.

#### ⚠️ Changes to importing

- `import "meta-scan"` gives the functions and does not start the panel. `import "meta-scan/auto"` starts it by itself, like the script tag. The new `./auto` export has types for both module formats.
- The README snippets pin 0.16.0 with the hash of the built file; `pnpm check:readme` compares version, hash and sizes with `dist/auto.global.js`, and the release build runs it.
- The build no longer puts the current year in the banner, so the same source gives the same file.
- `.env.example` is removed; releases use trusted publishing and need no token.

---

# v0.15.0 (Sun Apr 20 2025)

#### 🚀 Enhancement

- feat: Add visual indicators for missing critical metadata tags [#75](https://github.com/rjvim/meta-scan/pull/75) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.14.2 (Sat Apr 19 2025)

#### 🐛 Bug Fix

- Update version import to use window global and fix code formatting [#74](https://github.com/rjvim/meta-scan/pull/74) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.14.1 (Sat Apr 19 2025)

#### 🐛 Bug Fix

- fix: force rebuild [#73](https://github.com/rjvim/meta-scan/pull/73) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.14.0 (Sat Apr 19 2025)

#### 🚀 Enhancement

- feat: Make 5-tap feature opt-in with data-enable-tap-feature attribute [#71](https://github.com/rjvim/meta-scan/pull/71) ([@rjvim](https://github.com/rjvim))

#### 🐛 Bug Fix

- Update script tag and improve HTML formatting with proper indentation ([@rjvim](https://github.com/rjvim))
- Add logging to auto-initialize and disable auto-enable in test page [#70](https://github.com/rjvim/meta-scan/pull/70) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.13.1 (Thu Apr 17 2025)

#### 🐛 Bug Fix

- fix: prevent panel from opening when using tap feature [#69](https://github.com/rjvim/meta-scan/pull/69) ([@rjvim](https://github.com/rjvim))
- Bump version from 0.12.1 to 0.13.0 [#69](https://github.com/rjvim/meta-scan/pull/69) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.12.1 (Tue Apr 08 2025)

#### 🐛 Bug Fix

- Improve layout with flex container for better scrolling and fixed header/footer [#58](https://github.com/rjvim/meta-scan/pull/58) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.12.0 (Mon Apr 07 2025)

#### 🚀 Enhancement

- feat: enhance missing metadata tags display [#56](https://github.com/rjvim/meta-scan/pull/56) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.11.2 (Mon Apr 07 2025)

#### 🐛 Bug Fix

- Refactor metadata extraction with standardized keys and add missing tags detection [#53](https://github.com/rjvim/meta-scan/pull/53) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.11.1 (Mon Apr 07 2025)

#### 🐛 Bug Fix

- Add animations for panel toggle and theme switching [#52](https://github.com/rjvim/meta-scan/pull/52) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.11.0 (Thu Mar 27 2025)

#### 🚀 Enhancement

- feat: implement instant search with debouncing and highlighting [#48](https://github.com/rjvim/meta-scan/pull/48) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.10.2 (Thu Mar 27 2025)

#### 🐛 Bug Fix

- Fix JSON view scrolling and add proper metadata prefixes [#47](https://github.com/rjvim/meta-scan/pull/47) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.10.1 (Wed Mar 26 2025)

#### 🐛 Bug Fix

- refactor: remove Toast notifications from tap detector [#43](https://github.com/rjvim/meta-scan/pull/43) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.10.0 (Wed Mar 19 2025)

#### 🚀 Enhancement

- feat: show only search results when searching [#41](https://github.com/rjvim/meta-scan/pull/41) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.9.0 (Wed Mar 19 2025)

#### 🚀 Enhancement

- feat: Add 5-tap toggle feature for mobile users [#39](https://github.com/rjvim/meta-scan/pull/39) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.8.4 (Tue Mar 18 2025)

#### 🐛 Bug Fix

- refactor: improve header components and dropdown behavior [#38](https://github.com/rjvim/meta-scan/pull/38) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.8.3 (Tue Mar 18 2025)

#### 🐛 Bug Fix

- refactor: extract theme toggle into separate component [#37](https://github.com/rjvim/meta-scan/pull/37) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.8.2 (Tue Mar 18 2025)

#### 🐛 Bug Fix

- refactor: extract settings menu into separate component [#36](https://github.com/rjvim/meta-scan/pull/36) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.8.1 (Tue Mar 18 2025)

#### 🐛 Bug Fix

- refactor: merge MetadataLayoutWrapper into MetadataLayout [#35](https://github.com/rjvim/meta-scan/pull/35) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.8.0 (Tue Mar 18 2025)

#### 🚀 Enhancement

- feat: merge UI controls into metadata layout header [#34](https://github.com/rjvim/meta-scan/pull/34) ([@rjvim](https://github.com/rjvim))

#### 🐛 Bug Fix

- fix: Enhance test page with comprehensive metadata for extraction testing [#32](https://github.com/rjvim/meta-scan/pull/32) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.7.0 (Mon Mar 17 2025)

#### 🚀 Enhancement

- feat: enhance MetaScan with structured data and improved UI [#31](https://github.com/rjvim/meta-scan/pull/31) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.6.0 (Mon Mar 17 2025)

#### 🚀 Enhancement

- Position-dropdown-menu [#30](https://github.com/rjvim/meta-scan/pull/30) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.9 (Mon Mar 17 2025)

#### 🐛 Bug Fix

- fix: Enhance JSON copy functionality with improved reliability and accessibility [#29](https://github.com/rjvim/meta-scan/pull/29) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.8 (Mon Mar 17 2025)

#### 🐛 Bug Fix

- Add Copy JSON Feature to MetaScan's Metadata Viewer [#28](https://github.com/rjvim/meta-scan/pull/28) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.7 (Sun Mar 16 2025)

#### 🐛 Bug Fix

- fix: remove logs [#27](https://github.com/rjvim/meta-scan/pull/27) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.6 (Sun Mar 16 2025)

#### 🐛 Bug Fix

- Change color 4 [#26](https://github.com/rjvim/meta-scan/pull/26) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.5 (Sun Mar 16 2025)

#### 🐛 Bug Fix

- fix: change color 3 [#25](https://github.com/rjvim/meta-scan/pull/25) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.4 (Sun Mar 16 2025)

#### 🐛 Bug Fix

- fix: version [#24](https://github.com/rjvim/meta-scan/pull/24) ([@rjvim](https://github.com/rjvim))
- Change_color_2 [#23](https://github.com/rjvim/meta-scan/pull/23) ([@rjvim](https://github.com/rjvim))
- fix: change color [#22](https://github.com/rjvim/meta-scan/pull/22) ([@rjvim](https://github.com/rjvim))
- Get_version_check [#21](https://github.com/rjvim/meta-scan/pull/21) ([@rjvim](https://github.com/rjvim))
- fix: change color [#20](https://github.com/rjvim/meta-scan/pull/20) ([@rjvim](https://github.com/rjvim))
- docs: change something [#19](https://github.com/rjvim/meta-scan/pull/19) ([@rjvim](https://github.com/rjvim))
- Get_version_check [#18](https://github.com/rjvim/meta-scan/pull/18) ([@rjvim](https://github.com/rjvim))
- Get_version_check [#17](https://github.com/rjvim/meta-scan/pull/17) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.3 (Sun Mar 16 2025)

#### 🐛 Bug Fix

- Get_version_check [#16](https://github.com/rjvim/meta-scan/pull/16) ([@rjvim](https://github.com/rjvim))
- fix: add serve cmd to dev ([@rjvim](https://github.com/rjvim))
- fix: add src/ui/styles.processed.css to ignore ([@rjvim](https://github.com/rjvim))
- fix: ignore src/ui/styles.processed.css ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.2 (Sun Mar 16 2025)

#### 🐛 Bug Fix

- fix: styles [#15](https://github.com/rjvim/meta-scan/pull/15) ([@rjvim](https://github.com/rjvim))
- fix: add version to the help and support card [#14](https://github.com/rjvim/meta-scan/pull/14) ([@rjvim](https://github.com/rjvim))
- docs: Update README.md ([@rjvim](https://github.com/rjvim))
- fix: styles ([@rjvim](https://github.com/rjvim))

#### ⚠️ Pushed to `main`

- Merge branch 'main' of github.com:rjvim/meta-scan ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.1 (Sat Mar 15 2025)

#### 🐛 Bug Fix

- fix: styles [#13](https://github.com/rjvim/meta-scan/pull/13) ([@rjvim](https://github.com/rjvim))
- Changed the Settings Icon to Help and Support Icon. [#12](https://github.com/rjvim/meta-scan/pull/12) ([@rjvim](https://github.com/rjvim))
- refactor: Fix Typescript Interfaces ([@rjvim](https://github.com/rjvim))
- fix: commit styles ([@rjvim](https://github.com/rjvim))
- Fix: Styles ([@rjvim](https://github.com/rjvim))
- fix: format file ([@rjvim](https://github.com/rjvim))
- fix: rebuild css ([@rjvim](https://github.com/rjvim))

#### ⚠️ Pushed to `main`

- Update README.md ([@rjvim](https://github.com/rjvim))
- Merge branch 'main' of github.com:rjvim/meta-scan ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.5.0 (Sat Mar 15 2025)

#### 🚀 Enhancement

- Settings-icon [#9](https://github.com/rjvim/meta-scan/pull/9) ([@rjvim](https://github.com/rjvim))

#### 🐛 Bug Fix

- refactor: Reorganize CSS utility classes [#10](https://github.com/rjvim/meta-scan/pull/10) ([@rjvim](https://github.com/rjvim))
- fix: update script source URL from unpkg to jsdelivr for improved reliability ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.4.0 (Sat Mar 15 2025)

#### 🚀 Enhancement

- feat: enhance UI styles with additional utility classes and animations ([@rjvim](https://github.com/rjvim))
- Cards [#6](https://github.com/rjvim/meta-scan/pull/6) ([@rjvim](https://github.com/rjvim))

#### 🐛 Bug Fix

- refactor: clean up unused CSS classes and reorganize styles for bette… [#8](https://github.com/rjvim/meta-scan/pull/8) ([@rjvim](https://github.com/rjvim))
- chore: remove all-contributors plugin from configuration [#7](https://github.com/rjvim/meta-scan/pull/7) ([@rjvim](https://github.com/rjvim))
- docs: add README.md with project overview and usage instructions ([@rjvim](https://github.com/rjvim))

#### ⚠️ Pushed to `main`

- Merge branch 'main' of github.com:rjvim/meta-scan ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.3.1 (Fri Mar 14 2025)

#### 🐛 Bug Fix

- fix: update togglePanel to save UI state on toggle [#4](https://github.com/rjvim/meta-scan/pull/4) ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))

---

# v0.3.0 (Fri Mar 14 2025)

#### 🚀 Enhancement

- feat: move icon components to separate file for better organization and reusability [#3](https://github.com/rjvim/meta-scan/pull/3) ([@rjvim](https://github.com/rjvim))
- feat: add TypeScript types to MetadataPanel and related components for improved type safety ([@rjvim](https://github.com/rjvim))
- feat: integrate centralized logging utility for improved console output ([@rjvim](https://github.com/rjvim))
- feat: add position controls and new icon components for enhanced UI functionality ([@rjvim](https://github.com/rjvim))
- feat: enhance UI styles and improve icon dimensions for better responsiveness ([@rjvim](https://github.com/rjvim))
- feat: add centralized logging utility with configurable log levels and environment awareness ([@rjvim](https://github.com/rjvim))
- feat: update MenuIcon SVG dimensions and paths for improved design ([@rjvim](https://github.com/rjvim))
- feat: integrate MetadataPanel and enhance theme toggle functionality ([@rjvim](https://github.com/rjvim))
- feat: enable auto configuration, add theme handling, and implement loading indicator ([@rjvim](https://github.com/rjvim))
- feat: add auto-enable configuration and improve initialization logic ([@rjvim](https://github.com/rjvim))
- feat: implement auto-update feature and DOM change monitoring ([@rjvim](https://github.com/rjvim))
- feat: add canary script for automated canary releases [#1](https://github.com/rjvim/meta-scan/pull/1) ([@rjvim](https://github.com/rjvim))
- feat: add GitHub Actions workflow for automated release process and version bump checks ([@rjvim](https://github.com/rjvim))
- feat: add position switcher for UI panel and save state to local storage ([@rjvim](https://github.com/rjvim))
- feat: add utility function for class name merging and update UI positioning ([@rjvim](https://github.com/rjvim))
- feat: implement UI state management with local storage and enhance toggle functionality ([@rjvim](https://github.com/rjvim))
- feat: enhance metadata display with tabbed navigation and additional metadata fields ([@rjvim](https://github.com/rjvim))
- feat: implement toggle button UI and integrate processed CSS styles ([@rjvim](https://github.com/rjvim))
- feat: init codebase ([@rjvim](https://github.com/rjvim))

#### 🐛 Bug Fix

- refactor: remove structured data handling from metadata extraction and UI components ([@rjvim](https://github.com/rjvim))
- refactor: remove autoOpen option and clean up unused components and functions ([@rjvim](https://github.com/rjvim))
- fix: correct title spelling in index.html ([@rjvim](https://github.com/rjvim))
- refactor: clean up unused CSS classes and optimize styles [#1](https://github.com/rjvim/meta-scan/pull/1) ([@rjvim](https://github.com/rjvim))
- chore: update .gitignore to include .env and add auto-related dependencies in package.json ([@rjvim](https://github.com/rjvim))
- refactor: simplify renderUI function by removing position parameter and update App component props ([@rjvim](https://github.com/rjvim))
- refactor: remove onClose prop from App component and simplify render logic ([@rjvim](https://github.com/rjvim))
- refactor: clean up UI component code and improve formatting ([@rjvim](https://github.com/rjvim))
- refactor: remove unused cleanup import from UI module ([@rjvim](https://github.com/rjvim))
- refactor: remove showUI and destroyUI functions from UI module ([@rjvim](https://github.com/rjvim))
- refactor: remove UI panel functions and cleanup logic from MetaScan API ([@rjvim](https://github.com/rjvim))
- refactor: remove toggle functionality and update UI component integration ([@rjvim](https://github.com/rjvim))

#### ⚠️ Pushed to `main`

- Merge branch 'main' of github.com:rjvim/meta-scan ([@rjvim](https://github.com/rjvim))
- meta-scan: add and commit all files ([@rjvim](https://github.com/rjvim))

#### Authors: 1

- Rajiv Seelam ([@rjvim](https://github.com/rjvim))
