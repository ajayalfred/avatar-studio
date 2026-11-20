# Omnitar React

Animated SVG companions extracted from Omnitar Studio. Includes 25 characters, four materials, facial expressions, body gestures, and task activities. Requires React 19; works with server rendering. No image API, remote assets, or runtime dependencies beyond React.

## Install from the GitHub repository

Start at [the repository installation guide](https://github.com/ajayalfred/avatar-studio#install-the-avatars-in-another-app) when an agent or developer receives the GitHub URL. This package is a workspace inside the Studio repository; build and pack it from the repository root:

```sh
git clone https://github.com/ajayalfred/avatar-studio.git
cd avatar-studio
npm ci
npm run pack:library
npm run check:package
```

The build requires Node.js 22+, npm, and Python 3. Copy `outputs/omnitar-react-0.1.0.tgz` into the consuming app's `vendor/` directory, then run this from that app:

```sh
npm install ./vendor/omnitar-react-0.1.0.tgz
```

Commit the vendored archive, dependency change, and lockfile in the consuming app, and record the source commit SHA. This makes installation reproducible without a sibling clone or a published registry package. If you already have the archive, no source build or Python is needed. The consuming app requires React 19. The Git URL for the repository root installs the Studio, so use the packed workspace archive for integration.

## Usage

```jsx
import { useRef } from 'react';
import { Omnitar } from '@omnitar/react';
import { otto } from '@omnitar/react/avatars/otto';
import '@omnitar/react/styles.css';

export function Companion() {
  const avatar = useRef(null);
  return <>
    <Omnitar ref={avatar} avatar={otto} size={48} material="felt"
      theme="light" activity="reading" aria-label="Reading your document" />
    <button onClick={() => avatar.current.play('jump')}>Jump</button>
    <button onClick={() => avatar.current.express('happy')}>Happy</button>
  </>;
}
```

Import each character from its own entry point. Available exports are `otto`, `pip`, `blob`, `squircle`, `mochi`, `gemma`, `dewey`, `bean`, `nimbus`, `clover`, `hugo`, `orbit`, `tilda`, `brio`, `felix`, `koda`, `milo`, `margo`, `penny`, `ziggy`, `sol`, `bibi`, `echo`, `faye`, and `puff`. Each file exports the matching named definition. Definitions contain trusted generated SVG: never replace their markup with untrusted input.

## Props

| Prop | Default | Behavior |
| --- | --- | --- |
| `avatar` | Required | Imported character definition. |
| `size` | `96` | Square SVG canvas size in pixels. |
| `material` | `flat` | `flat`, `felt`, `satin`, or `ghostly`. |
| `theme` | `light` | `light` or `dark`, scoped to this instance. Does not style the host page. |
| `expression` | `auto` | `auto`, `neutral`, or one named expression. |
| `activity` | `null` | `planning`, `reading`, `coding`, `tools`, or `null`. |
| `costume` | `null` | `santa-hat` or `null`. A fitted hat that follows live body animation without changing playback. |
| `eyes` | `dark` | `dark` preserves the complete face; `light` shows white eyes at 1.3× and hides eyebrows and the mouth across all themes/materials. |
| `active` | `true` | Suspend when false; resume using the existing visibility/tab behavior when true. |
| `className`, `style` | — | Outer wrapper customization. The canvas and task-prop overflow remain transparent. |
| `aria-label` | Character name | Accessible name for the image. |
| `decorative` | `false` | Hide the entire avatar from assistive technology. |

Expressions: `look`, `happy`, `curious`, `focused`, `thinking`, `wink`, `aha`, `listening`, `reassure`.

Named expressions play on prop changes and reset to neutral after five seconds; Look completes its 5.6-second observation. They stop automatic facial cycling until `expression` changes back to `auto`, `ref.setExpression('auto')` is called, or the component remounts. Unchanged props and size/material/theme changes never restart playback. Use the ref to replay the same expression or motion. Activities loop until stopped or interrupted. Prop requests are applied when their value changes; commands can supersede them. Use `onActivityChange` to keep external selection state synchronized.

## Commands and callbacks

`ref.play(name)` plays `enter-up`, `jump`, `bounce`, `lean`, `hop-return`, `shuffle`, `jump-spin`, `vertical-spin`, or `random`. Random chooses one body gesture or one full task cycle. Body motions never autoplay.

`ref.express(name)` repeats a named expression. `ref.setExpression(mode)` also accepts `auto` and `neutral`. `ref.setActivity(nameOrNull)` selects or stops an activity; selecting an already running activity does nothing. A manual face or body command interrupts activities with the existing eased handoff. A body command preserves the automatic/manual facial mode.

`onExpressionChange(expressionOrNull)` reports manual facial selection and the start of its return to neutral. `onActivityChange(activityOrNull)` reports continuing task selection and interruption; one-shot tasks chosen by Random do not select the task control. `onMotionComplete(motion)` reports a completed named body gesture. Interrupted, hidden/canceled, and reduced-motion-suppressed gestures do not report successful completion. Individual Random gestures report their underlying motion; Random tasks are activities, not body-completion events.

## Groups

```jsx
import { Omnitar, OmnitarGroup } from '@omnitar/react';

<OmnitarGroup ref={groupRef} onActivityChange={setSelectedActivity}>
  <Omnitar avatar={otto} />
  <Omnitar avatar={otto} material="ghostly" theme="dark" />
</OmnitarGroup>
// groupRef.current.express('happy');
// groupRef.current.setActivity('planning');
// groupRef.current.play('random');
```

The provider adds no layout element. It shares commands, varied initial face bags, and shuffled Random choices. Individual instances retain their own blinks and can receive independent prop requests. Added members inherit the current group selection; removing a member does not recreate others. Group setters are idempotent: a toggle button should send `null` when its selected task is clicked again. Group motion completion reports once after all members finish the same named gesture; group Random has no aggregate completion event.

All instances in a document share one browser RAF and visibility/reduced-motion subscriptions, including instances outside a group. Teardown releases them when the last instance unmounts. Respecting reduced motion and page visibility is built in. Hidden/disabled avatars follow Studio's cancellation/restart behavior rather than freezing midway through every motion.

Avatars gently float up and down independently above a fixed invisible floor, with equal resting clearance across silhouettes. A soft transparent ground shadow responds to the live body position, height, and contour through gestures and tasks. Idle travel is 4.8px at 96px size over a 3-second cycle, with independent phases; reduced motion shows a static floating pose and shadow. Task props share the avatar's elevation while their panels remain upright.

Set `costume="santa-hat"` to add a red Santa cap, white brim, and pom-pom. Change it to `null` to remove the costume. Each instance has an independent costume selection; changing it preserves the mounted SVG, facial mode, tasks, and gestures. Hats follow the live crown and body transforms in both themes and all materials. Allow top SVG overflow for the accessory, as well as right overflow for task props.

Set `eyes="light"` for white eyes at 1.3× size with no eyebrows or mouth, or `eyes="dark"` for the original complete face. Each Light eye scales around its own live center. This scoped appearance choice also applies to Ghostly; it preserves the SVG, facial mode, blinking, tasks, body motion and costume. The public `EyeStyle` type contains both choices.

## Server rendering and styling

Importing the package does not access `window` or `document`. SVG IDs use React `useId` for stable hydration and independent duplicate characters. When rendering multiple independent React roots, supply distinct matching `identifierPrefix` values to server and client roots. Include the CSS once. It contains only `.omnitar`-scoped avatar/material rules; it never writes to `html`, `body`, or global controls.

The artwork is inline SVG driven by the included runtime, not a standalone scripted image file. The canvas is square; task accessories intentionally overflow slightly to the right. Render it in a container that permits this overflow when props are visible.
