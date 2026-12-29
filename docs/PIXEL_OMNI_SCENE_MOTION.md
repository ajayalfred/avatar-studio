# Pixel Omni scene motion

Designing is the reference for standalone scenes that build an artifact over
time. Its artboard provides a stable frame while the layout visibly takes shape.
Use that approach for the other standalone objects registered in
`src/pixel-omni/objects.js`. The workflow drawings live in
`src/pixel-omni/workflow-objects.js`.

- Choose a recognizable container and a single action it can show. Design on
  the 32 × 32 artwork grid and preview at 32px and 64px. Make each moving part
  readable at the smaller size with broad pixel shapes and clear contrast.
- Keep the container still. Animate the work inside it in the order it would
  happen. In Designing, the header draws left to right, then the main preview
  traces its outline, then the two supporting cards appear one at a time.
- Use the direction of the work to guide the motion. Extend a stroke as it is
  drawn, move a packet up during a transfer, or grow a task bar along its
  timeline. Use finer time steps for continuous movement while keeping the same
  artwork grid at every display size.
- Let each step finish before starting the next. Hold the finished object long
  enough to recognize it and use that completed pose for reduced motion.
- Keep the major shapes opaque. Use contrast for the active marks and reserve
  lower-contrast detail for surfaces and guides. Inspect the early, middle, and
  finished poses at native display sizes.

## Loop endings

Choose a loop that fits the action. Watch the end and start together at 32px
and 64px so you can see whether the last beat leads naturally into the first.

- **Reverse a reversible action.** In Folder, the flap opens, the page rises
  and holds, the page slides back in, and the flap closes. Browsing follows
  the same scroll path down and back up. Searching and Search Text retrace the
  lens's path after a short pause.
- **Advance after completed work.** Give the result a readable hold, then
  introduce the next page, conversation, task, or run. Keep the surrounding
  frame steady while the finished content leaves and fresh content arrives.
  Fetching Data sends its packet up into the receiver before the next scan.
  Reading turns the next page in the same direction each time.
- **Keep continuous motion continuous.** Processing rotates in one direction
  and Thinking pulses in sequence. Waiting for You holds its completed
  question mark, then clears it for the next redraw. Paused and Stopped use
  steady poses. The 32-grid Christmas hat keeps its brim still while the tip
  flicks and settles.
