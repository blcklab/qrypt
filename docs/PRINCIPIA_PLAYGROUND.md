# Qrypt Playground

The default QR Studio uses the published 0.1.0 package, with separately editable HTML, CSS and JavaScript. Four collections isolate module loading. No application dependency changes are necessary.

Run `node scripts/verify-principia-qrypt.mjs` from the repository root. To test the installed release, pass the absolute path to its package directory as the first argument. Pass the path to a Principia checkout as the second argument to enable browser tests with its installed DOMPurify and Playwright. See the script for prerequisites.

For a portfolio screenshot, select QR Studio, keep the default rounded modules and expand the preview. Matrix round-trip checks do not establish physical scan reliability. Image decoding uses a local file, not a network or camera request. Export markup and data URLs are selectable; the sandbox does not grant downloads. The signature lab requires Web Crypto and is educational only; never deploy private signing keys in the browser.

Existing Principia configuration should be merged rather than replaced. Commit `.principia`, `principia.config.json`, this document and the verifier, then push your repository. No npm release is required.
