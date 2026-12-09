# Lucide icons for Pixel Omni scenes

The user requested matching Lucide icons for the11 current Lucide enterprise scenes.
Reading, Searching, Thinking and Processing retain their established artwork.

| Scene | Official Lucide icon | Animation |
| --- | --- | --- |
| Planning | `calendar-days` | Select dates in sequence. |
| Fetching Data | `database-arrow-up` | Enlarge and raise the connected arrow; keep the cylinder fixed. |
| Analyzing | `chart-column-increasing` | Grow bars from left to right, then hold. |
| Writing | `file-pen-line` | Move the pen and extend the writing line. |
| Designing | `pen-tool` | Pivot the nib around its point. |
| Testing | `list-checks` | Reveal the two checks sequentially. |
| Evaluating | `gauge` | Sweep the needle toward a result, then hold. |
| Connecting | `link` | Bring the chain halves together, reveal the connecting bridge, hold, then separate. |
| Paused | `pause` | Steady filled bars; compact vertical layout. |
| Stopped | `square` | Steady filled square. |
| Waiting for You | `message-circle-question-mark` (question only) | Enlarge the question, omit the outer circle, and alternate the separated dot between dark ink tones. |

`icons/` contains unmodified SVGs downloaded from the official
[Lucide repository](https://github.com/lucide-icons/lucide). `source.json` pins
every file's exact SHA256. Generation verifies those hashes and uses local
files only. The original ISC and Feather-derived MIT notices are in `LICENSE`;
the reusable package includes them in `THIRD_PARTY_NOTICES.txt`.

Run `npm run generate:pixel:scenes` to compile
`src/pixel-omni/lucide-scenes.generated.json`; do not edit the atlas by hand.
The compiler uses ffmpeg with librsvg. It samples actual SVG area at8×
resolution, then emits opaque whole pixels on the12/9/7-cell object grids.
All animation transforms apply before this final quantization. Paused/Stopped
use filled source shapes. At the coarsest detail, the calendar omits its middle
date column to leave room between marks. The database arrow is enlarged to
remain legible. Waiting uses only the question hook from its source SVG, enlarged
to fill the object region. Its stem and dot snap to the native grid with a clear
paper row between them at every detail. The source SVGs themselves remain unchanged.

The white space behind an icon is a borderless warm-paper plate with clipped
corner cells. It covers the avatar beneath the entire icon, including its
interior holes. Static strokes use the avatar's darkest ink; animated details
use its dark outline hue. There is no alpha fade or body-colored object fill.
The existing sampler supplies one stable lower-right anchor for the whole
loop. The avatar remains visible and blinking behind it.

Then run `npm run check:pixel:contrast` and inspect actual-size offline frames.
`node scripts/render-pixel-actions.mjs --avatar=otto --theme=light` generates
native-size sheets, eight-phase strips and GIFs. Build with
`npm run build:pixel` to refresh the reusable package; package builds use the
checked-in atlas and require neither ffmpeg nor network access.
