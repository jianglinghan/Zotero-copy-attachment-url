CopyAttachmentURL = {
	id: null,
	version: null,
	rootURI: null,
	initialized: false,
	prefListeners: [],

	// Preference keys
	// Zotero.Prefs.get() prepends ZOTERO_CONFIG.PREF_BRANCH ("extensions.zotero."),
	// so we use only the short name (relative to that branch).
	PREFS: {
		TOOLBAR_BTN: 'copy-attachment-url.showToolbarButton',
		CTX_MENU: 'copy-attachment-url.showContextMenu',
		TOOLS_MENU: 'copy-attachment-url.showToolsMenu',
		COPY_NEWLINE: 'copy-attachment-url.copyNewline',
		HIDE_LABEL: 'copy-attachment-url.hideCopyUrlLabel',
	},

	init({ id, version, rootURI }) {
		if (this.initialized) return;
		this.id = id;
		this.version = version;
		this.rootURI = rootURI;
		this.initialized = true;
	},

	log(msg) {
		Zotero.debug("CopyAttachmentURL: " + msg);
	},

	// --- Utility ---

	// Replace the toolbar button to reflect the hide-label preference.
	// Fluent resolves data-l10n-id at creation time and there is no reliable
	// way to remove an already-resolved label from a XUL toolbarbutton.
	// Recreating the button — with or without data-l10n-id — guarantees
	// the label state matches the pref at every render.
	_replaceToolbarButton(window, doc) {
		let oldBtn = doc.getElementById('copy-attachment-url-toolbarbutton');
		let parent = oldBtn?.parentNode;
		let ref = oldBtn?.nextSibling;
		if (oldBtn) oldBtn.remove();

		let hide = Zotero.Prefs.get(this.PREFS.HIDE_LABEL);
		let btn = doc.createXULElement('toolbarbutton');
		btn.id = 'copy-attachment-url-toolbarbutton';
		btn.setAttribute('class', 'zotero-tb-button copy-attachment-url-btn');
		// Always set data-l10n-id so the tooltip gets localized
		btn.setAttribute('data-l10n-id', 'copy-attachment-url-button');
		btn.addEventListener('command', () => {
			CopyAttachmentURL.copyAttachmentURL(window, btn);
		});

		if (parent) {
			parent.insertBefore(btn, ref);
		} else {
			// Fallback — find search bar and insert before it
			let searchBar = doc.getElementById('zotero-tb-search') || doc.getElementById('searchitem');
			if (searchBar && searchBar.parentNode) {
				parent = searchBar.parentNode;
				parent.parentNode.insertBefore(btn, parent);
			} else {
				let toolbar = doc.getElementById('zotero-item-toolbar') || doc.getElementById('zotero-toolbar');
				if (toolbar) {
					toolbar.appendChild(btn);
				} else {
					this.log("Could not find toolbar for replacement");
					return null;
				}
			}
		}

		if (hide) {
			// After Fluent resolves data-l10n-id, nuke the internal label element
			btn.removeAttribute('data-l10n-id');
			btn.removeAttribute('label');
			let textNode = btn.querySelector('.toolbarbutton-text');
			if (textNode) {
				textNode.remove();
			}
		}
		this.log('_replaceToolbarButton: hide=' + hide);
		return btn;
	},

	// --- Window-level setup (FTL, stylesheet) ---

	_ensureWindowSetup(window) {
		let doc = window.document;
		if (doc.getElementById('copy-attachment-url-stylesheet')) return; // already set up

		// Use Fluent for localization
		window.MozXULElement.insertFTLIfNeeded("copy-attachment-url.ftl");

		// Add stylesheet
		let link = doc.createElement('link');
		link.id = 'copy-attachment-url-stylesheet';
		link.type = 'text/css';
		link.rel = 'stylesheet';
		link.href = this.rootURI + 'style.css';
		doc.documentElement.appendChild(link);
	},

	// --- Element management ---

		_addToolbarButton(window, doc) {
			let existing = doc.getElementById("copy-attachment-url-toolbarbutton");
			if (existing) return existing;

			return this._replaceToolbarButton(window, doc);
		},

	_removeToolbarButton(doc) {
		doc.getElementById('copy-attachment-url-toolbarbutton')?.remove();
	},

	_addContextMenuItem(window, doc) {
		let existing = doc.getElementById('copy-attachment-url-context-menuitem');
		if (existing) return existing;

		let item = doc.createXULElement('menuitem');
		item.id = 'copy-attachment-url-context-menuitem';
		item.setAttribute('data-l10n-id', 'copy-attachment-url-menuitem');
		item.addEventListener('command', () => {
			CopyAttachmentURL.copyAttachmentURL(window);
		});

		let popup = doc.getElementById('zotero-itemmenu');
		if (popup) {
			popup.appendChild(item);
			this.log("Added context menu item");
			return item;
		}
		this.log("Could not find zotero-itemmenu");
		return null;
	},

	_removeContextMenuItem(doc) {
		doc.getElementById('copy-attachment-url-context-menuitem')?.remove();
	},

	_addToolsMenuItem(window, doc) {
		let existing = doc.getElementById('copy-attachment-url-tools-menuitem');
		if (existing) return existing;

		let item = doc.createXULElement('menuitem');
		item.id = 'copy-attachment-url-tools-menuitem';
		item.setAttribute('data-l10n-id', 'copy-attachment-url-menuitem');
		item.addEventListener('command', () => {
			CopyAttachmentURL.copyAttachmentURL(window);
		});

		let popup = doc.getElementById('menu_ToolsPopup');
		if (popup) {
			popup.appendChild(item);
			this.log("Added Tools menu item");
			return item;
		}
		this.log("Could not find menu_ToolsPopup");
		return null;
	},

	_removeToolsMenuItem(doc) {
		doc.getElementById('copy-attachment-url-tools-menuitem')?.remove();
	},

	// --- Preference-driven add/remove per window ---

	_syncWindowToPrefs(window) {
		let doc = window.document;
		this._ensureWindowSetup(window);

		if (Zotero.Prefs.get(this.PREFS.TOOLBAR_BTN)) {
			// _replaceToolbarButton creates or replaces the button, applying
			// the current hide-label preference by including or omitting
			// data-l10n-id at creation time.
			this._replaceToolbarButton(window, doc);
		} else {
			this._removeToolbarButton(doc);
		}

		if (Zotero.Prefs.get(this.PREFS.CTX_MENU)) {
			this._addContextMenuItem(window, doc);
		} else {
			this._removeContextMenuItem(doc);
		}

		if (Zotero.Prefs.get(this.PREFS.TOOLS_MENU)) {
			this._addToolsMenuItem(window, doc);
		} else {
			this._removeToolsMenuItem(doc);
		}
	},

	// --- Public API ---

	addToAllWindows() {
		for (let win of Zotero.getMainWindows()) {
			if (!win.ZoteroPane) continue;
			this._syncWindowToPrefs(win);
		}
	},

	addToWindow(window) {
		this._syncWindowToPrefs(window);
	},

	removeFromWindow(window) {
		let doc = window.document;
		doc.getElementById('copy-attachment-url-stylesheet')?.remove();
		this._removeToolbarButton(doc);
		this._removeContextMenuItem(doc);
		this._removeToolsMenuItem(doc);
	},

	removeFromAllWindows() {
		for (let win of Zotero.getMainWindows()) {
			if (!win.ZoteroPane) continue;
			this.removeFromWindow(win);
		}
	},

	// --- Copy functionality ---

	_showCopiedFeedback(btn) {
		if (!btn) return;
		btn.classList.add('copied');
		setTimeout(() => btn.classList.remove('copied'), 1500);
	},

	async copyAttachmentURL(window, btn) {
		try {
			var items = window.ZoteroPane.getSelectedItems();
			if (!items || items.length === 0) {
				window.alert("No items selected");
				return;
			}

			var useNewline = Zotero.Prefs.get(this.PREFS.COPY_NEWLINE);
			var separator = useNewline ? '\n' : ' ';

			var urls = [];
			for (let item of items) {
				// If the selected item is itself an attachment, get its file path directly
				if (item.isAttachment()) {
					let path = await item.getFilePathAsync();
					if (path) {
						urls.push(PathUtils.toFileURI(path));
					}
					continue;
				}

				// Otherwise, get child attachments
				let attachments = await item.getAttachments();
				if (!attachments || attachments.length === 0) continue;

				for (let attachmentID of attachments) {
					let attachment = await Zotero.Items.getAsync(attachmentID);
					if (!attachment) continue;

					let path = await attachment.getFilePathAsync();
					if (path) {
						urls.push(PathUtils.toFileURI(path));
					}
				}
			}

			if (urls.length === 0) {
				window.alert("No attachment files found for selected items");
				return;
			}

			let clipboardStr = urls.join(separator);
			let clipboardHelper = Cc["@mozilla.org/widget/clipboardhelper;1"]
				.getService(Ci.nsIClipboardHelper);
			clipboardHelper.copyString(clipboardStr);

			this.log("Copied URLs: " + clipboardStr);

			if (btn) {
				this._showCopiedFeedback(btn);
			}
		} catch (e) {
			this.log("Error: " + e.message + " - " + e.stack);
			window.alert("Error copying attachment URL: " + e.message);
		}
	},

	// --- Preference listeners ---

	_registerPrefListeners() {
		if (this.prefListeners.length > 0) return; // already registered

		var self = this;
		var callback = function (pref) {
			if (!pref.startsWith('extensions.zotero.copy-attachment-url.')) return;
			self.log("Preference changed: " + pref);
			for (let win of Zotero.getMainWindows()) {
				if (!win.ZoteroPane) continue;
				self._syncWindowToPrefs(win);
			}
		};

		// Register listener via the internal observer
		// Zotero 10 uses Services.prefs.addObserver
		this._prefObserver = function(subject, topic, data) {
			callback(data);
		};
		Services.prefs.addObserver('extensions.zotero.copy-attachment-url.', this._prefObserver);
		this.prefListeners.push(this._prefObserver);
		this.log("Registered preference observers");
	},

	_unregisterPrefListeners() {
		for (let obs of this.prefListeners) {
			try {
				Services.prefs.removeObserver('extensions.zotero.copy-attachment-url.', obs);
			} catch (e) {
				this.log("Error removing observer: " + e);
			}
		}
		this.prefListeners = [];
	},

	// --- Lifecycle ---

	async main() {
		this._registerPrefListeners();
		this.log("Plugin ready");
	},

	destroy() {
		this._unregisterPrefListeners();
		this.removeFromAllWindows();
	},
};