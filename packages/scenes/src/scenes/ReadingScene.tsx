import { useId, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { otto } from '@omnitar/react/avatars/otto';
import {
  AvatarInScene,
  Dot,
  SceneFrame,
  Solid,
  useSceneClock,
  useWindow,
} from '../hairline';
import {
  CARRIED,
  OTTO_SIZE,
  SC,
  STACK_AT,
  STACK_TOP,
  LAMP,
  bookPaths,
  cartPaths,
  freeTransform,
  frontPortion,
  lampPaths,
  layoutLower,
  rugPaths,
  shelfPaths,
  shelvedTransform,
  stackPaths,
} from './reading/model';
import { LOOP_S, REST_T, ROW, dewey, deweyFace, flight, highlightWindow, type Flight } from './reading/timeline';
import { CartBook, Line, RowBook, Walker, useCartLift } from './reading/parts';

/*
 * Box 5, Reading Nook. Otto reads on a stack of books under a floor lamp while
 * Dewey shelves three books from a cart, one trip each: a bounce knocks a book
 * up onto his head, he hops along the shelf, jumps, and the book tips upright
 * and slides into its gap. The gap's leaning neighbour stands up to make room
 * and the row settles in a wave. While Dewey rests at the cart the three books
 * go back down a return chute: they sink through the shelf board and rise into
 * the tray again, nearest first, so the loop closes on a still frame.
 *
 * Paint order (ascending x − y, with the flying book moved between layers only
 * where nothing overlaps): rug, shelf interior and rows, shelf case, cart (far
 * half, the book popping out, its books, near half), the book entering the
 * shelf (clipped to what the case cannot hide), Dewey, the book on his head,
 * lamp, Otto's stack, Otto.
 */

const LOOP_MS = Math.round(LOOP_S * 1000);
const SHELF = shelfPaths(SC);
const CART = cartPaths(SC);
const LAMP_P = lampPaths(SC);
const RUG = rugPaths(SC);
const STACK = stackPaths(SC);
const LOWER_BOOKS = layoutLower().map((b) => bookPaths(SC, b, shelvedTransform(b)));
const OTTO_AT: [number, number, number] = [STACK_AT[0], STACK_AT[1], STACK_TOP];
const BEAD: [number, number, number] = [LAMP.cx + 3.4, LAMP.cy - 3.4, 33];
const toP = (s: number) => s / LOOP_S;
const EMPTY = { sil: '', crease: '' };

const flyPaths = (f: Flight | null) =>
  f ? bookPaths(SC, CARRIED[f.k], freeTransform(CARRIED[f.k], f.centre, f.flip)) : EMPTY;

export function ReadingScene() {
  const { progress } = useSceneClock(LOOP_MS, toP(REST_T));
  const t = useTransform(progress, (p) => p * LOOP_S);
  const clipId = `reading-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  // Dewey's face is keyed to the clock (a prop, not a command), so a frozen frame shows the face it should.
  const [face, setFace] = useState(() => deweyFace(t.get()));
  const faceNow = useRef(face);
  useMotionValueEvent(t, 'change', (s) => {
    const f = deweyFace(s);
    if (f !== faceNow.current) setFace((faceNow.current = f));
  });
  const jolt = useCartLift(t);

  // One bright book at a time: the next to go, then the one in hand, handed on as each settles.
  const fade = toP(0.18);
  const w0 = highlightWindow(0), w1 = highlightWindow(1), w2 = highlightWindow(2);
  const highlights = [
    useWindow(progress, toP(w0[0]), toP(w0[1]), fade),
    useWindow(progress, toP(w1[0]), toP(w1[1]), fade),
    useWindow(progress, toP(w2[0]), toP(w2[1]), fade),
  ];

  // The book in flight is drawn in whichever layer it is passing through.
  const fly = useTransform(t, flight);
  const flyBook = useTransform(fly, flyPaths);
  const flySil = useTransform(flyBook, (p) => p.sil), flyCrease = useTransform(flyBook, (p) => p.crease);
  const flyHi = useTransform(() => {
    const f = fly.get(), h = highlights.map((v) => v.get());
    return f ? h[f.k] : 0;
  });
  const inCart = useTransform(fly, (f) => (f?.layer === 'cart' ? 1 : 0));
  const entering = useTransform(fly, (f) => (f?.layer === 'entering' ? 1 : 0));
  const onHead = useTransform(fly, (f) => (f?.layer === 'carried' ? 1 : 0));
  const front = useTransform(fly, (f) =>
    f?.layer === 'entering' ? frontPortion(SC, CARRIED[f.k], freeTransform(CARRIED[f.k], f.centre, f.flip)) : '',
  );
  const flyingBook = { sil: flySil, crease: flyCrease };

  const pose = useTransform(t, dewey);

  return (
    <SceneFrame scene={SC} aria-label="Otto reads on a stack of books while Dewey shelves books from a cart, one at a time">
      <defs>
        <clipPath id={clipId}>
          <path d={SHELF.outside} clipRule="evenodd" />
          <path d={SHELF.upperHole} />
          <motion.path d={front} />
        </clipPath>
      </defs>

      <Solid paths={RUG} />

      {/* Shelf: interior first, then the case as one plate with the openings cut out. */}
      <Line d={SHELF.body} tone="none" fill />
      <Line d={SHELF.backs} tone="lo" />
      {LOWER_BOOKS.map((p, i) => (
        <Solid key={i} paths={p} />
      ))}
      {ROW.books.map((_, i) => (
        <RowBook key={i} i={i} t={t} highlights={highlights} />
      ))}
      <Line d={SHELF.face} tone="none" fill rule="evenodd" />
      <Line d={SHELF.body} />
      <Line d={SHELF.crease} tone="lo" />
      <Line d={SHELF.rims} tone="mid" />

      {/* Cart: back wheels, far half, books, near half, front wheels. It jolts as one when Dewey lands beside it. */}
      <motion.g style={jolt}>
        {CART.wheels.slice(0, 2).map((p, i) => (
          <Solid key={i} paths={p} />
        ))}
        <Line d={CART.body} tone="none" fill />
        <Line d={CART.farRim} tone="mid" />
        <Line d={CART.floorSeam} tone="lo" />
      </motion.g>
      <Solid paths={flyingBook} opacity={inCart} highlight={flyHi} />
      {[0, 1, 2].map((k) => (
        <CartBook key={k} k={k} t={t} highlight={highlights[k]} />
      ))}
      <motion.g style={jolt}>
        <Line d={CART.near} tone="none" fill />
        <Line d={CART.body} />
        <Line d={CART.nearTop} tone="lo" />
        <Line d={CART.nearRim} tone="mid" />
        {CART.wheels.slice(2).map((p, i) => (
          <Solid key={i} paths={p} />
        ))}
      </motion.g>

      <g clipPath={`url(#${clipId})`}>
        <Solid paths={flyingBook} opacity={entering} highlight={flyHi} />
      </g>
      <Walker pose={pose} face={face} />
      <Solid paths={flyingBook} opacity={onHead} highlight={flyHi} />

      <Solid paths={LAMP_P.base} />
      <Solid paths={LAMP_P.stem} />
      <Line d={LAMP_P.chain} />
      <Dot at={BEAD} r={0.6} flat={false} />
      <Solid paths={LAMP_P.shade} />

      {STACK.map((p, i) => (
        <Solid key={i} paths={p} />
      ))}
      <AvatarInScene avatar={otto} at={OTTO_AT} size={OTTO_SIZE} activity="reading" />
    </SceneFrame>
  );
}
