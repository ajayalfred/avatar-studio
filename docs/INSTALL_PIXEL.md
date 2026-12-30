# Install Pixel Omni

`@omnitar/pixel` ships the 64 named avatars from Studio's 32-grid gallery, all
current scenes and emotions, and optional role badges. The app can pass each
avatar its own scene, display size, tile settings and badge.

1. Use Node.js 22+ and a React 19 application.
2. From the `main` branch of [avatar-studio](https://github.com/ajayalfred/avatar-studio),
   run `git pull --ff-only origin main`, `npm ci`, and `npm run pack:pixel`.
3. Copy `outputs/omnitar-pixel-1.2.0.tgz` to the consuming app's `vendor/` directory.
   Run `npm install ./vendor/omnitar-pixel-1.2.0.tgz` in that app. Record the source
   commit and keep the archive with the consuming app's lockfile.
4. Import individual avatar definitions for the avatars the app uses.

```tsx
import { PixelOmniTile, type PixelScene } from '@omnitar/pixel';
import { otto } from '@omnitar/pixel/avatars/otto';

function LeadAvatar({ scene, dark }: { scene: PixelScene; dark: boolean }) {
  return (
    <PixelOmniTile
      avatar={otto}
      size={40}
      scene={scene}
      badge={{ initials: 'L', label: 'Lead' }}
      badgePosition="right"
      badgeColor="light"
      theme={dark ? 'dark' : 'light'}
      lead
    />
  );
}
```

Use `PixelOmni` for the SVG component, or `PixelOmniTile` for an optional badge.
Current scenes, emotions and size presets are available from the package root.
Use `@omnitar/pixel/catalog` for avatar names and import paths and
`@omnitar/pixel/export` for still SVG or PNG. See the
[package API](../packages/pixel/README.md) for the full prop and scene list.

For the integrating agent:

> Install the `@omnitar/pixel` 1.2.0 archive built from avatar-studio with
> `npm run pack:pixel`. Vendor the archive and record its source commit.
> Import each 32-grid avatar from its individual subpath. Drive `scene`,
> `emotion`, `size`, `background` and badge props from the application's state.
> Use the application's theme for badge contrast and retain its layout.
