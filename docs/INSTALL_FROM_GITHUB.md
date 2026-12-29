# Agent integration checklist: start from GitHub

Source repository: https://github.com/ajayalfred/avatar-studio

For **Pixel Omni**, use the independent [`@omnitar/pixel` package](../packages/pixel/README.md) and [Pixel Omni installation guide](INSTALL_PIXEL.md): `npm run pack:pixel` produces `outputs/omnitar-pixel-1.0.0.tgz`. It includes the 32-grid avatars, current scenes, emotions and role badges without the Flat 2D runtime or Studio CSS. Install the archive in the consuming app; this package is not yet published to npm.

For the **New Scenes illustrations**, use the separate [`@omnitar/illustrations` package](../packages/illustrations/README.md): `npm run pack:illustrations` and `npm run check:illustrations` produce and verify `outputs/omnitar-illustrations-0.4.0.tgz`. Every component accepts `animated` (default false); six Automation and all nine current Agent Factory scenes support motion; other current scenes use static fallback. Its individual imports, theme/size/backdrop props and separate metadata catalog work without Studio CSS. See [Use the illustrations in another React app](INSTALL_ILLUSTRATIONS.md) for the full installation and component examples. Follow the same vendored-archive/source-SHA workflow below. The remaining guide describes the avatar package specifically.

Use this guide when integrating the avatars into a different codebase. The root README contains the complete clone/build/install commands. `packages/react/README.md` documents every public prop, ref command, callback, expression, motion, and task. `AGENTS.md` describes repository rules; `docs/SVG_AVATAR_ANIMATION.md` is the detailed design/engine reference when extending the implementation.

## 1. Inspect the target app

- Identify its React version, framework, package manager, and global CSS import location. The package currently supports React 19. Treat a React major-version change as separate work rather than changing it silently.
- Identify where the avatar belongs, the desired character, size, material, and whether it represents a continuing task or an idle companion. Default to the existing app's styling and layout.
- Use the existing app's dependency workflow and verification commands. The root README shows npm commands; use the equivalent local-tarball install command if the target app uses a different package manager.

## 2. Produce the library from a clone

```sh
git clone https://github.com/ajayalfred/avatar-studio.git
cd avatar-studio
npm ci
npm run pack:library
npm run check:package
git rev-parse HEAD
```

Node.js 22+, npm, and Python 3 are build prerequisites. A specific source commit can be checked out before `npm ci`. The archive is `outputs/omnitar-react-0.1.0.tgz`. The package version is defined in `packages/react/package.json`; use the generated filename printed by the pack command if the version changes.

The root project is the Studio application, and build output is ignored by Git. Install the generated workspace archive into the target app rather than using a root-level Git dependency. No registry publication is needed.

## 3. Make the target app independent of the clone

- Copy the generated archive into the target app's `vendor/` folder and install that local archive. For npm: `npm install ./vendor/omnitar-react-0.1.0.tgz`.
- Keep the archive, package manifest, and lockfile in the target app's source control. Avoid an absolute path or a dependency that points into a developer's external clone.
- Record the source repository URL, full commit SHA, and package version in the target app's integration notes. Replace the vendored archive and refresh the dependency/lockfile intentionally when upgrading.

## 4. Integrate through the public API

- Import `Omnitar` and types from `@omnitar/react`, and each character from its individual entry point, such as `@omnitar/react/avatars/otto`. Import `@omnitar/react/styles.css` once in the framework's global CSS location.
- The package is interactive React code. With server-component frameworks, place interactive usage in a client component. The package supports server rendering and hydration; independent React roots should use distinct matching `identifierPrefix` values.
- Use props for size, material, local theme, expression, and continuing activity. Use refs for repeatable motion/expression commands. Unchanged props do not restart playback. Use callbacks to synchronize selection state when a command interrupts a task.
- Public task names are `planning`, `reading`, `coding`, and `tools`. Defaults are 96px, Flat, light theme, automatic independent facial cycling, and no body motion/task. Set `expression="neutral"` to opt out of cycling.
- Give informative instances an `aria-label`, or use `decorative` when the avatar conveys no additional information. Permit modest right-side overflow for task props.
- Use `OmnitarGroup` only when shared commands or shuffled group choices are needed. Duplicate characters are supported; IDs and playback state are independent.

The consuming app needs the library and CSS, not Studio controls, Huddle layout, gallery images/videos, Python scripts, Blender, or private engine imports. Preserve the approved geometry and timings through the public API unless the task explicitly asks to change them.

## 5. Verify and report

- Run the target app's relevant checks and build. Confirm imports/types/CSS resolve from the installed archive and that its package and lockfile use the vendored path.
- Exercise the chosen activity or command, interruption/reset behavior, and cleanup. If multiple avatars are used, include duplicate-character instances and independent state. Preserve built-in reduced-motion and page-visibility behavior.
- The source repository provides `npm test`, `npm run check:animations`, and `npm run check:package`. Its browser checks are disabled; local tests and SVG rasterization are the established verification path.
- Report where the avatar was integrated, the source commit/package version, and the checks completed. Do not imply registry publication or deployment merely because installation succeeded.
