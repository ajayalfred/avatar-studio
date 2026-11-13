# React consumer example

If you arrived from the GitHub URL, follow [the repository installation steps](../../README.md#install-the-avatars-in-another-app) first. Build the library archive from the repository root:

```sh
npm ci
npm run pack:library
```

Then, from this directory:

```sh
npm install
npm run dev
```

This example installs the real `.tgz` archive, not the workspace source. Copy it to another project by updating the `@omnitar/react` file path in `package.json`, or install the archive directly in your existing React 19 app. `App.tsx` demonstrates activity props, repeatable ref commands, callbacks, individual avatar imports, and a group. The example needs no backend or image API.

For a production app, copy the archive into that app’s `vendor/` folder, install it from there, and commit the archive plus the dependency and lockfile changes. Record the source commit SHA. This example uses a relative archive path inside the clone only to make the demo convenient to run.
