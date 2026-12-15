<a id="ch05"></a>
# 5. From a checkout to a public fitting room

**Question:** How do we know the visitor received the website we tested?

This final chapter connects build output, hosting and evidence. You should be
able to release a small inventory change without publishing private references
or mistaking a green local build for a public website.

## Static is an architectural boundary

Vite compiles the browser application into `dist`. GitHub Pages serves those
files over HTTPS. There is no runtime server that can update inventory, call an
AI with a hidden API key or persist an account's clothes. Inventory changes
therefore mean reviewing source, rebuilding and publishing. This follows the
owner's intended workflow: provide new garment references to the development
partner, then update the site's reviewed inventory.

The Vite base path is `/Valet-de-chambre/`. It matters because this is a project
site under an account domain, not the domain root. Asset URLs must keep the
prefix. A development server that accepts any root path can hide broken
deployment paths, so the browser suite uses the real prefix even locally.

### Worked example CH05-W01: change a garment safely

Add a confirmed garment and its rules, update geometry if its silhouette is
new, and revise the counts in the interface and relevant tests. Run
`npm run build`, `npm test` and `npm run test:e2e`. The build includes strict
typechecking. Unit cases examine inventory, pairing invariants and stored data;
browser cases exercise a real WebGL canvas and actual user actions.

Review the changed source, stage only intended files, and commit using the
verified owner identity. The Pages workflow builds on main, runs the checks,
then uploads only `dist`. The deploy job receives Pages and identity-token
permissions; the build job only reads source. A hosted failure stops deployment
rather than publishing unverified output.

### Changed-condition retry CH05-R01: the hosted browser fails

A passing local Edge run does not prove a Linux Chromium run. Inspect the
actual failing step and its logs before changing code or retrying. A missing
browser installation is different from a broken saved-look assertion. Correct
the relevant cause, publish the reviewed correction, and bind the result to
its new commit. Do not describe a previous commit's successful checks as proof
that the correction deployed.

<a id="ch05-q01"></a>
**CH05-Q01.** Why does a successful Pages API setup response not establish that
the wardrobe is online? [Attempt first.](#ch05-a01)

## Observe the target, not a proxy

The exact run must finish successfully for the intended source commit.
Then open the public URL and repeat meaningful browser behavior: inventory
count, canvas startup, outfit change, saved state and mobile layout. Fetch
the live HTML and referenced assets, comparing them with the committed build
when making an exact-byte claim. A status code alone can belong to a cached,
old or error-shaped page.

The source repository also holds teaching documents and workstreams, but they
are not automatically deployed as a file server. Only `dist` is the Pages
artifact. Private photos in ignored `.local/references`, browser profiles,
venvs and context material must remain outside staging and deployment.
Original screenshots can be deliberately copied into public documentation
after review, never through an entire-workspace copy.

## Keep completion multidimensional

Three finite workstreams track application behavior, documentation and
deployment. Each has a repository issue and one Project item. Descriptions,
backlinks and states must agree after a meaningful update. The index and
perpetual development ledger are excluded from feature issues because their
purpose is navigation and history, not a finite outcome.

Even when those workstreams are complete, human acceptance is still separate.
This first version has no owner review yet. It does not guarantee fit,
photorealistic material, exact garment backs or preference agreement.
Technical evidence supports a narrower and useful claim: the named version
can be loaded and used at its public address with the tested behavior.

## Answer and next-maintainer exercise

<a id="ch05-a01"></a>
**CH05-A01.** Setup configures a destination; it does not upload a working
artifact. The workflow could fail, publish an old commit or produce bad asset
paths. A successful exact-source deployment and independent public browser
observations establish delivery. [Return to CH05-Q01.](#ch05-q01)

**CH05-R02.** A new top appears locally but not on the public page. Work backward
through live HTML/assets, deployment commit, build output and inventory source.
Do not start by clearing someone else's browser data. The first differing
boundary identifies whether the issue is publication, build or source.
Evidence: S07 and S08. Current release facts live in `docs/DELIVERY.md`, not in
an undated claim inside this chapter.
