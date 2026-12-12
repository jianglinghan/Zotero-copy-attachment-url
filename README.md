# Copy Attachment URL

[![Zotero 中文社区 · 已收录](https://zotero-chinese.com/badges/listed.svg)](https://zotero-chinese.com/plugins/)

A Zotero plugin that copies attachment file URLs to clipboard.

## Usage

### Zotero Items

1. Select one or more items in your Zotero library
2. Click the **CopyURL** button in the toolbar, or right click the item

| Toolbar Button | Right-Click Menu |
|---|---|
| ![Click toolbar button](readme/1.png) | ![Right click item](readme/2.png) |

3. A temporary ✅ shows when the URL is copied successfully

![Copied feedback](readme/3.png)

### Attached Files Under Items

1. Select an attached file under a Zotero item
2. Click the **CopyURL** button in the toolbar, or right click the attached file

| Toolbar Button | Right-Click Menu |
|---|---|
| ![Click toolbar button for attachment](readme/4.png) | ![Right click attachment](readme/5.png) |

3. A temporary ✅ shows when the URL is copied successfully

![Copied feedback for attachment](readme/6.png)

### Hide "CopyURL" Text on Toolbar

You can hide/show the **"CopyURL"** text on the toolbar button via Preferences.

| Show Text | Hide Text |
|---|---|
| ![Show CopyURL text](readme/7.png) | ![Hide CopyURL text](readme/8.png) |

Open Zotero → Tools → Plugins → Copy Attachment URL → Preferences, then check/uncheck **Hide "CopyURL" Text on Toolbar Button**.

## Settings

| Setting | Description |
|---------|-------------|
| Show Toolbar Button | Show/hide the CopyURL button in toolbar |
| Hide "CopyURL" Text | Show icon only (no label) on toolbar button |
| Show Right-Click Context Menu | Add CopyURL to item right-click menu |
| Show in Tools Menu | Add CopyURL to Tools menu |
| Separate Multiple URLs with Newline | Use newline instead of space between URLs |

## Compatibility

- Zotero 7 – 10

## Installation

1. Download the latest `.xpi` from [Releases](https://github.com/jianglinghan/Zotero-copy-attachment-url/releases)
2. In Zotero: Tools → Plugins → gear icon → Install Plugin From File…
3. Select the downloaded `.xpi` file

## Build from Source

```bash
cd src
zip -r ../copy-attachment-url_v1.0.0.xpi . -x ".*" -x "BUILD.md"
```

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Plugin manifest |
| `bootstrap.js` | Entry point (lifecycle hooks) |
| `copy-attachment-url.js` | Core logic |
| `prefs.js` | Default preferences |
| `preferences.xhtml` | Settings panel |
| `style.css` | Toolbar button icon |
| `icon.png` | Plugin icon |
| `update.json` | Auto-update manifest |
| `locale/en-US/*.ftl` | English localization |
| `locale/zh-CN/*.ftl` | Chinese localization |

## License

MIT