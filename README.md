# Tavanex public MVP

The public demonstration runs entirely in the visitor’s browser. It contains no private compute URL, service credential, payment integration, network request, or mechanism to execute submitted code. Inventory, hardware, analytics, agent actions and billing are illustrative. Projects, files and demo activity persist in local storage; reset is available in Settings.

## Run and deploy

Serve this directory with a static HTTP server, for example `python3 -m http.server 8000 --directory .`. Open `http://127.0.0.1:8000`. No dependencies or build are required. The contents of this directory can be deployed directly to GitHub Pages from a public source repository. The site uses relative asset paths and hash-based navigation, so it works at a repository subpath.

## Explore

1. Start demo. Create a project, upload a small text file or store a Git repository reference.
2. Compare GPU offers, reserve a rental, and open the Compute and Experiments tabs. Wait for simulated provisioning. Run a demo experiment, inspect logs, download results and release compute.
3. In Provider Console connect an illustrative GPU and publish it. Reserve it from Marketplace. Configure an internal-use window and observe the existing booking protection.
4. In Agent Hub create an agent with a low limit. Request allocation above that limit, approve the request, execute an experiment, retrieve results and revoke the grant.
5. Billing and Notifications show local simulated receipts and event records. Settings offers light/dark appearance, Persian RTL navigation and reset.

## Checks

On macOS, run `/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc model.js tests/model.test.js` for the domain workflow checks. The frontend requires a modern browser. Private compute software is maintained separately and must never be hosted with this demo.
