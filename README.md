# MetaScan: Lightweight Webpage Metadata Extraction Tool

MetaScan is a lightweight (about 39.4 kB gzipped) client-side JavaScript tool that extracts and visualizes metadata from any webpage via a simple script tag. It provides an intuitive UI with standardized metadata formatting to analyze and offer insights into basic meta tags, Open Graph, Twitter Cards, technical metadata, and structured data.

## Why Choose MetaScan?

✨ **Immediate Visibility** - Get instant access to all webpage metadata without leaving your site  
⚡ **Fast Performance** - Small footprint (about 39.4 kB gzipped, 147.5 kB raw) with no dependencies to load: Preact is bundled into the one script file  
🛠️ **Developer Friendly** - Perfect for debugging, testing, and validating metadata implementations  
🔄 **SEO Insights** - Identify and fix metadata issues that impact search rankings  
🌗 **Clean UI** - Modern interface with dark/light mode  
🔒 **Client-Side Only** - No data sent to servers, works offline and respects privacy  
🔍 **Enhanced Search** - Powerful search functionality across all metadata categories with prefix support (og:, twitter:, meta:)

## Features

- 🚀 One script file with nothing else to load, small footprint
- 🔌 Simple installation with a single script tag
- 🔍 Comprehensive metadata extraction with standardized keys and missing tag detection
- 🚨 Visual indicator for missing critical metadata with count badge
- 🎨 Clean, modern UI with dark/light mode support and smooth theme transition animations
- 🎛️ Configurable positioning on any corner of the screen with improved dropdown positioning
- 📋 Copy functionality for metadata values with standardized formatting
- 🧩 Structured data extraction (JSON-LD and Microdata)
- 🔎 Advanced search with prefix support and dedicated results view
- 📱 Mobile-friendly with opt-in 5-tap toggle feature and improved animations
- 🔄 Integrated UI controls with enhanced component structure
- ✨ Smooth animations for panel opening/closing and theme switching with improved transitions

## Who Is MetaScan For?

MetaScan is designed to serve the needs of various professionals working with web content:

### Web Developers
- **Verify Metadata Implementation** - Instantly check metadata implementation during development
- **Identify Missing Critical Tags** - Quickly spot missing critical metadata with visual indicators and counts
- **Solve Structured Data Issues** - Resolve structured data problems without external tools
- **Implement Open Graph and Twitter Card Tags** - Ensure correct implementation of Open Graph and Twitter Card tags
- **Test Responsive Behavior** - Test metadata responsiveness across all devices

### SEO Specialists
- **Audit Metadata** - Get complete visibility into metadata completeness and accuracy
- **Verify Structured Data** - Check JSON-LD and Microdata implementation with a single click
- **Optimize Social Sharing** - Improve Open Graph and Twitter Card implementations for better engagement
- **Protect Search Rankings** - Identify metadata issues that could harm search rankings

### Content Managers
- **Preview Social Sharing** - See how content will appear when shared on social platforms
- **Ensure Proper Metadata** - Check metadata before content goes live
- **Maintain Brand Consistency** - Verify metadata consistency across the website
- **Document Metadata** - Copy metadata for reporting and collaboration

### Technical Marketers
- **Optimize Landing Pages** - Fine-tune landing pages for better social sharing and SEO impact
- **Verify Campaign Parameters** - Check campaign tracking parameters and metadata
- **Ensure Brand Consistency** - Maintain brand consistency across digital properties
- **Test Metadata Changes** - Validate metadata changes without developer assistance

### QA Testers
- **Validate Metadata** - Easily validate metadata against project requirements
- **Detect Errors** - Catch structured data implementation errors before they reach production
- **Verify Consistency** - Check metadata consistency across different page templates
- **Streamline Testing** - Integrate metadata validation into existing testing workflows

## Installation

MetaScan is a tool for development and review. Use it on development, staging and preview pages, not on production pages for your visitors.

Add the script tag to your HTML. Use `https://`, an exact version, and the `integrity` hash, so the browser refuses a file that is not the one you reviewed. The snippets below are for version 0.16.0.

### Using jsdelivr

```html
<script
  crossorigin="anonymous"
  src="https://cdn.jsdelivr.net/npm/meta-scan@0.16.0/dist/auto.global.js"
  integrity="sha384-Y0bIm/M6txrhy3Qs+DR+OH1A1rG1fHabpUAmSqAlBK5S/+UBuqj677V6A9hdI/ja"
  data-auto-enable="true"
></script>
```

### Using unpkg

```html
<script
  crossorigin="anonymous"
  src="https://unpkg.com/meta-scan@0.16.0/dist/auto.global.js"
  integrity="sha384-Y0bIm/M6txrhy3Qs+DR+OH1A1rG1fHabpUAmSqAlBK5S/+UBuqj677V6A9hdI/ja"
  data-auto-enable="true"
></script>
```

Never leave out the version. A snippet without it loads whatever version is newest on the day.

### Releases and upgrades

Releases are manual: a maintainer starts the release job, and nothing is published by itself. To upgrade, change the version in the URL and the hash together. To get the hash for another version, download the file from npm and hash that file:

```sh
npm pack meta-scan@0.16.0
tar xzf meta-scan-0.16.0.tgz
echo "sha384-$(openssl dgst -sha384 -binary package/dist/auto.global.js | openssl base64 -A)"
```

Change `0.16.0` to the version you want. The jsdelivr and unpkg files are the same bytes as the npm file, so the same hash works for both.

### Self-hosting

You can copy `auto.global.js` to your own server under any name. The script reads its options from its own tag, so `data-auto-enable="false"` works without the name containing "meta-scan". If your loader runs the script in a way that has no script tag of its own (a module, a dynamic loader), call `MetaScan` from your code instead; only `data-auto-enable="false"` is then read from a tag whose address looks like MetaScan's, and the other data attributes are ignored.

### Importing the package

`import "meta-scan"` gives you the functions (`MetaScan`, `init`, `enableOrDisable`, `getMetadata`) and does not start the panel. `import "meta-scan/auto"` starts it by itself, like the script tag does.

### Limits

The panel lives in a closed shadow root. That does not protect a script-tag install from a page that patches `Element.prototype.attachShadow` before MetaScan loads: such a page can still reach the root. Use MetaScan on pages you control.

Keys typed in the panel stay in the panel, so they do not start the page's own shortcuts. One case cannot be closed while the panel lives in the page: a page listener in the capture phase (`addEventListener("keydown", fn, true)`) still sees each key. This is true for the script tag and for the Chrome extension.

### Using it on a server

The package has a `meta-scan/core` entry that extracts metadata from any DOM `Document`, such as one parsed by `linkedom`. It does not load Preact, CSS or `window`:

```js
import { parseHTML } from "linkedom";
import { extractMetadata } from "meta-scan/core";

const { document } = parseHTML(html);
const metadata = extractMetadata(document);
```

### Configuration Options

You can control whether MetaScan is enabled on page load with the `data-auto-enable` attribute:

```html
<script
  crossorigin="anonymous"
  src="https://cdn.jsdelivr.net/npm/meta-scan@0.16.0/dist/auto.global.js"
  integrity="sha384-Y0bIm/M6txrhy3Qs+DR+OH1A1rG1fHabpUAmSqAlBK5S/+UBuqj677V6A9hdI/ja"
  data-auto-enable="false"
></script>
```

When `data-auto-enable` is set to "false", the tool won't run automatically, but can be enabled later by opening the browser console and running:

```javascript
window.MetaScan.enableOrDisable(true);
```

## Programmatic Control

```javascript
// Enable or disable MetaScan
window.MetaScan.enableOrDisable(true);

// Get metadata as an object
const metadata = window.MetaScan.getMetadata();
console.log(metadata);
```

You can also enable or disable MetaScan without JavaScript by using the 5-tap feature described in the [Mobile-Friendly Features](#mobile-friendly-features) section.

## Mobile-Friendly Features

### 5-Tap Toggle

MetaScan can be enabled or disabled by tapping anywhere on the page 5 times in quick succession (within 3 seconds). This is particularly useful on mobile devices where accessing the console is not practical.

As you tap, a subtle indicator will show your progress toward the 5 taps required to toggle the state. When the sequence is completed, a toast notification will confirm that MetaScan has been enabled or disabled.

#### 5-Tap Feature Configuration:

The 5-tap feature allows users to toggle MetaScan visibility by tapping 5 times anywhere on the page. This feature is now **opt-in** and can be controlled with the `data-enable-tap-feature` attribute:

```html
<script
  crossorigin="anonymous"
  src="https://cdn.jsdelivr.net/npm/meta-scan@0.16.0/dist/auto.global.js"
  integrity="sha384-Y0bIm/M6txrhy3Qs+DR+OH1A1rG1fHabpUAmSqAlBK5S/+UBuqj677V6A9hdI/ja"
  data-enable-tap-feature="true"
></script>
```

#### How to Use the 5-Tap Feature:

1. First, ensure the feature is enabled with `data-enable-tap-feature="true"`
2. **Tap anywhere on the page** 5 times within 3 seconds
3. After the 5th tap, MetaScan will toggle between enabled and disabled states
4. Only the "M" icon will appear/disappear (the panel will remain closed)
5. To toggle again, tap 5 more times

#### Behavior with Different Configurations:

- `data-auto-enable="true"`: MetaScan is visible by default
- `data-auto-enable="false" data-enable-tap-feature="false"`: MetaScan is hidden by default and the tap feature is disabled
- `data-auto-enable="false" data-enable-tap-feature="true"`: MetaScan is hidden by default but can be toggled with 5 taps

#### Troubleshooting:

- Make sure to complete all 5 taps within the 3-second window
- Verify that `data-enable-tap-feature="true"` is set if you want to use this feature
- Tap on any part of the page (not just the document body)
- If you're having trouble, try tapping on empty areas of the page
- Check your browser console for log messages (useful for developers)

This feature works as a toggle - if MetaScan is currently enabled, the 5-tap sequence will disable it, and vice versa.

## Search Functionality

MetaScan provides a powerful search feature that helps you quickly find metadata across all categories:

#### Prefix Support
- Use `og:` to search OpenGraph metadata (e.g., `og:title`, `og:image`)
- Use `twitter:` to search Twitter Card metadata (e.g., `twitter:card`)
- Use `meta:` to search technical metadata (e.g., `meta:viewport`)

#### Search Features
- Case-insensitive search across all metadata categories
- Search by prefix, key, or value
- Real-time results with debounced updates
- Keyboard shortcuts (Ctrl+F/Cmd+F to focus, Esc to clear)
- Clear visual feedback with loading indicators

## Missing Metadata Tags

MetaScan helps identify missing metadata with an enhanced priority-based display:

#### Tag Display Features
- Priority-based organization (Critical, Medium, Low) for better focus on important issues
- Clean, visual design with color-coded sections and left border accents
- Bullet-point lists for improved readability
- Standardized tag names (e.g., `og:title`, `meta:description`)
- Visual indicators for each priority level
- Consistent styling with the rest of the UI

#### Missing Tag Detection
- Identifies missing required metadata based on best practices
- Shows standardized key names for easy implementation
- Provides clear descriptions of why each tag is important
- Displays a red badge with count of missing critical tags on the MetaScan icon
- Shows the exact count of missing critical tags in the panel footer
- Helps maintain metadata consistency across pages

## Extracted Metadata

MetaScan extracts the following metadata categories based on these interfaces:

```typescript
export interface MetadataResult {
  general: GeneralMetadata;
  opengraph: OpenGraphMetadata;
  twitter: TwitterMetadata;
  technical: TechnicalMetadata;
  structured?: StructuredData;
  extractedAt: string;
}

export interface GeneralMetadata {
  title?: string;
  description?: string;
  author?: string;
  keywords?: string[];
  favicons?: string[];
  themeColor?: string;
  manifestUrl?: string;
  [key: string]: string | string[] | undefined;
}

export interface OpenGraphMetadata {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
  siteName?: string;
  [key: string]: string | undefined;
}

export interface TwitterMetadata {
  card?: string;
  site?: string;
  creator?: string;
  title?: string;
  description?: string;
  image?: string;
  [key: string]: string | undefined;
}

export interface TechnicalMetadata {
  viewport?: string;
  canonical?: string;
  robots?: string;
  language?: string;
  charset?: string;
  contentSecurityPolicy?: string;
  strictTransportSecurity?: string;
  [key: string]: string | undefined;
}

export interface StructuredData {
  jsonLd: any[];
  microdata: MicrodataItem[];
}

export interface MicrodataItem {
  type: string;
  properties: Record<string, string>;
}
```

## Structured Data Extraction

MetaScan extracts structured data from webpages, including:

1. **JSON-LD**: Extracts all JSON-LD scripts from the page, which are commonly used for rich search results.

2. **Microdata**: Extracts HTML microdata annotations, providing insights into how search engines interpret your content.

This makes MetaScan an invaluable tool for SEO professionals and developers who need to debug structured data implementations.

## UI Improvements

The MetaScan interface has been redesigned for better usability:

- **Integrated Header Controls**: All controls (position, settings, theme toggle, JSON view) are now in a single header with improved Button and Dropdown components
- **Simplified Layout**: Cleaner component structure with logical separation of concerns and standardized metadata display
- **Enhanced Missing Tags Panel**: Reorganized missing tags by priority level with visual improvements and color-coded sections
- **Improved Dropdown Positioning**: Enhanced dropdown positioning with better panel location awareness
- **Enhanced Error Handling**: Robust error handling for structured data extraction with detailed logging
- **Dedicated Search Results View**: When searching, the UI shows only matching results across all categories
- **Improved Search Experience**: Search highlighting and keyboard shortcuts for better usability
- **Streamlined Component Structure**: Modular code organization with reusable Button and Dropdown components
- **Smooth Animations**: Polished animations with improved theme toggle transitions
- **Adaptive Animations**: Position-aware animations that adapt to the panel's corner position with enhanced transitions

## Code Architecture

MetaScan has been refactored for better maintainability and extensibility:

- **Modular Components**: UI elements split into logical, reusable components:
  - Base UI components (Button, Dropdown, MetadataItem, MetadataImage, Card)
  - Tab content components (GeneralTab, OpenGraphTab, TwitterTab, etc.)
  - Header components (MetadataHeader, PositionControl, SettingsMenu)
  - Search components with keyboard shortcuts
- **Separation of Concerns**: Clear distinction between UI components, utility functions, and business logic
- **Improved Error Handling**: Comprehensive try/catch blocks with detailed error logging and fallback behavior
- **Enhanced Type Safety**: Proper TypeScript annotations throughout the codebase
- **Optimized Search**: Efficient search implementation with debouncing for better performance
- **Standardized Metadata**: 
  - Consistent key prefixes (meta:, og:, twitter:) across all categories
  - Standardized field ordering and display formatting
  - Improved missing tags detection with standardized keys
  - Enhanced metadata extraction with better error handling
- **Animation System**:
  - Improved theme toggle transitions
  - Enhanced dropdown positioning and animations
  - Position-aware panel animations

- **Enhanced Configuration**:
  - Opt-in 5-tap feature with `data-enable-tap-feature` attribute
  - Improved initialization with better attribute handling
  - Consistent state management across features

## Chrome Extension

The same panel also ships as a Manifest V3 Chrome extension, built from the same source. It is not part of the npm package.

Build and load it unpacked:

1. `pnpm install && pnpm build:extension` writes `dist-extension/`.
2. Open `chrome://extensions`, turn on Developer mode, choose "Load unpacked" and pick `dist-extension/`.
3. Click the toolbar icon: the panel opens on the current page. A second click closes it, a third opens it again with fresh data.

`pnpm package:extension` also writes `dist-extension-<version>.zip`.

On pages where Chrome allows no scripts (`chrome://`, the Web Store) and on pages that have no place for a panel (XML, RSS, SVG, a frameset, a page that is still empty) the icon shows the badge "n/a" and a title that says so.

If the site has its own MetaScan panel, the extension hides it while its own panel is on the page and shows it again when you close with the toolbar icon.

Permissions, and nothing else is requested:

| Permission | Used for |
|---|---|
| `activeTab` | Run the panel on the tab where you clicked the icon, only after that click |
| `scripting` | Inject the panel script into that tab, in the extension's isolated world |
| `storage` | Remember panel position and theme for all sites (`chrome.storage.local`) |

The extension makes no network calls. Preview images load only when you click "Load preview".

## License

MIT
