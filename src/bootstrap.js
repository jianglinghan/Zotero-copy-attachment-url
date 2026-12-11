var CopyAttachmentURL;

function log(msg) {
	Zotero.debug("CopyAttachmentURL: " + msg);
}

function install() {
	log("Installed v1.0.0");
}

async function startup({ id, version, rootURI }) {
	log("Starting v1.0.0");

	await Zotero.initializationPromise;

	// Register preferences pane
	Zotero.PreferencePanes.register({
		pluginID: 'copy-attachment-url@copy-url-dev-v2',
		src: rootURI + 'preferences.xhtml',
		label: "CopyURL",
		image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='context-fill' d='M4 1C2.346 1 1 2.346 1 4v8c0 1.654 1.346 3 3 3h4c1.654 0 3-1.346 3-3V9H9v3c0 .552-.448 1-1 1H4c-.552 0-1-.448-1-1V4c0-.552.448-1 1-1h4c.552 0 1 .448 1 1v3h2V4c0-1.654-1.346-3-3-3H4zm7 5v3H8v2h3v3h2v-3h3V9h-3V6h-2z'/%3E%3C/svg%3E"
	});

	Services.scriptloader.loadSubScript(rootURI + 'copy-attachment-url.js');
	CopyAttachmentURL.init({ id, version, rootURI });
	CopyAttachmentURL.addToAllWindows();
	await CopyAttachmentURL.main();
}

function onMainWindowLoad({ window }) {
	CopyAttachmentURL.addToWindow(window);
}

function onMainWindowUnload({ window }) {
	CopyAttachmentURL.removeFromWindow(window);
}

function shutdown() {
	log("Shutting down v1.0.0");
	CopyAttachmentURL.destroy();
	CopyAttachmentURL = undefined;
}

function uninstall() {
	log("Uninstalled v1.0.0");
}