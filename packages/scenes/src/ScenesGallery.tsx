import { Component, lazy, Suspense, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { SceneAvatarSizeContext } from './hairline/AvatarInScene';
import { AVATAR_SIZE } from './hairline/geometry';
import { ScenePlayback } from './hairline/playback';
import { sceneToken } from './tokens';

// Lazy so a scene module that fails to load (e.g. a missing export mid-edit) only empties its own tile.
const AutoCarouselScene = lazy(() => import('./scenes/AutoCarouselScene').then((m) => ({ default: m.AutoCarouselScene })));
const CanvasMuralScene = lazy(() => import('./scenes/CanvasMuralScene').then((m) => ({ default: m.CanvasMuralScene })));
const ElevatorScene = lazy(() => import('./scenes/ElevatorScene').then((m) => ({ default: m.ElevatorScene })));
const FactoryScene = lazy(() => import('./scenes/FactoryScene').then((m) => ({ default: m.FactoryScene })));
const FlowBranchScene = lazy(() => import('./scenes/FlowBranchScene').then((m) => ({ default: m.FlowBranchScene })));
const FlowRelayScene = lazy(() => import('./scenes/FlowRelayScene').then((m) => ({ default: m.FlowRelayScene })));
const GardenScene = lazy(() => import('./scenes/GardenScene').then((m) => ({ default: m.GardenScene })));
const InboxDeliveryScene = lazy(() => import('./scenes/InboxDeliveryScene').then((m) => ({ default: m.InboxDeliveryScene })));
const PlanningScene = lazy(() => import('./scenes/PlanningScene').then((m) => ({ default: m.PlanningScene })));
const ReadingScene = lazy(() => import('./scenes/ReadingScene').then((m) => ({ default: m.ReadingScene })));
const SeesawScene = lazy(() => import('./scenes/SeesawScene').then((m) => ({ default: m.SeesawScene })));
const TrampolineScene = lazy(() => import('./scenes/TrampolineScene').then((m) => ({ default: m.TrampolineScene })));

/** A Factory redesign under review: `scenes/factory/variants/<slug>/index.tsx` exports `FactoryVariant`. */
const factoryVariant = (load: () => Promise<{ FactoryVariant: ComponentType }>) => lazy(() => load().then((m) => ({ default: m.FactoryVariant })));

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export interface SceneTileDefinition {
  label: string;
  /** Export name in `src/scenes/<scene>Scene.tsx`, e.g. `Factory`. */
  scene: string;
  Scene: ComponentType;
}

export interface SceneSectionDefinition {
  title: string;
  tiles: SceneTileDefinition[];
}

export const SCENE_SECTIONS: SceneSectionDefinition[] = [
  {
    title: 'Playground',
    tiles: [
      { label: '02', scene: 'Factory', Scene: FactoryScene },
      { label: '03', scene: 'Seesaw', Scene: SeesawScene },
      { label: '04', scene: 'Trampoline', Scene: TrampolineScene },
      { label: '05', scene: 'Reading', Scene: ReadingScene },
      { label: '07', scene: 'Garden', Scene: GardenScene },
      { label: '08', scene: 'Elevator', Scene: ElevatorScene },
      { label: '09', scene: 'Planning', Scene: PlanningScene },
    ],
  },
  {
    title: 'Empty states',
    tiles: [
      { label: 'AUTOMATIONS · B', scene: 'AutoCarousel', Scene: AutoCarouselScene },
      { label: 'WORKFLOWS · A', scene: 'FlowRelay', Scene: FlowRelayScene },
      { label: 'WORKFLOWS · B', scene: 'FlowBranch', Scene: FlowBranchScene },
      { label: 'INBOX · A', scene: 'InboxDelivery', Scene: InboxDeliveryScene },
      { label: 'CANVAS · A', scene: 'CanvasMural', Scene: CanvasMuralScene },
    ],
  },
];

/**
 * TEMPORARY review section at the top of the Scenes tab: the box 02 redesigns in scenes/factory/variants/.
 * Delete it with the variants once one is picked. Its tiles are not library tiles (no `data-scene-tile`).
 */
const FACTORY_VARIANTS_REVIEW: SceneSectionDefinition = {
  title: 'Factory variants · temporary review',
  tiles: [
    { label: '02 · NOW', scene: 'Factory', Scene: FactoryScene },
    { label: '02 · A MONOLITH', scene: 'Factory-monolith', Scene: factoryVariant(() => import('./scenes/factory/variants/monolith/index')) },
    { label: '02 · B WORKS', scene: 'Factory-works', Scene: factoryVariant(() => import('./scenes/factory/variants/works/index')) },
    { label: '02 · C REFINED', scene: 'Factory-refined', Scene: factoryVariant(() => import('./scenes/factory/variants/refined/index')) },
    { label: '02 · D STEPPED', scene: 'Factory-stepped', Scene: factoryVariant(() => import('./scenes/factory/variants/stepped/index')) },
  ],
};

/** Scenes on the Studio's New Scenes tab, kept apart from the library above. Empty until the first new scene. */
export const NEW_SCENE_SECTIONS: SceneSectionDefinition[] = [];

const LABEL_STYLE: CSSProperties = {
  margin: 0,
  fontFamily: sceneToken('mono'),
  fontSize: 10,
  fontWeight: 400,
  lineHeight: '14px',
  color: sceneToken('mid'),
};

const TILE_STYLE: CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  aspectRatio: '10 / 7',
  minWidth: 0,
  borderRadius: 6,
  border: `1px solid ${sceneToken('lo')}`,
  backgroundColor: sceneToken('plate'),
};

function Tile({ label, scene, Scene, review = false }: SceneTileDefinition & { review?: boolean }) {
  return (
    <div data-scene-tile={review ? undefined : scene} data-factory-variant-tile={review ? scene : undefined} style={TILE_STYLE}>
      <span style={{ ...LABEL_STYLE, position: 'absolute', left: 8, top: 8, zIndex: 20 }} aria-hidden="true">
        {label}
      </span>
      <ScenePlayback>
        <SceneBoundary>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </SceneBoundary>
      </ScenePlayback>
    </div>
  );
}

export type ScenesGalleryLayout = 'grid' | 'thread';

export interface ScenesGalleryProps {
  /** `grid` (default): three 10:7 tiles per row. `thread`: one tile per row in a centred column. */
  layout?: ScenesGalleryLayout;
  /** Every avatar in every scene, in viewBox units. Defaults to AVATAR_SIZE, the size the scenes are composed at. */
  avatarSize?: number;
}

function Gallery({
  sections,
  review,
  marker,
  layout = 'grid',
  avatarSize = AVATAR_SIZE,
}: ScenesGalleryProps & { sections: SceneSectionDefinition[]; review?: SceneSectionDefinition; marker: 'data-scenes-gallery' | 'data-new-scenes-gallery' }) {
  const thread = layout === 'thread';
  const grid = { display: 'grid', gridTemplateColumns: thread ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))', gap: 6 };
  return (
    <SceneAvatarSizeContext.Provider value={avatarSize}>
      <div
        {...{ [marker]: '' }}
        data-layout={layout}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
          width: '100%',
          maxWidth: thread ? 1200 : 1920,
          marginInline: 'auto',
          paddingTop: 12,
          paddingBottom: 32,
        }}
      >
        {review && (
          <section data-factory-variants="" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={LABEL_STYLE}>{review.title.toUpperCase()}</h2>
            <div style={grid}>
              {review.tiles.map((tile) => (
                <Tile key={tile.label} {...tile} review />
              ))}
            </div>
          </section>
        )}
        {!review && sections.length === 0 && <p style={LABEL_STYLE}>NO NEW SCENES YET</p>}
        {sections.map((section) => (
          <section key={section.title} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={LABEL_STYLE}>{section.title.toUpperCase()}</h2>
            <div style={grid}>
              {section.tiles.map((tile) => (
                <Tile key={tile.label} {...tile} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </SceneAvatarSizeContext.Provider>
  );
}

/** Every scene in the library, per section: a 3-column grid of 10:7 tiles, or a single-column thread. */
export function ScenesGallery(props: ScenesGalleryProps) {
  return <Gallery {...props} sections={SCENE_SECTIONS} review={FACTORY_VARIANTS_REVIEW} marker="data-scenes-gallery" />;
}

/** The New Scenes tab (NEW_SCENE_SECTIONS), laid out like the library. */
export function NewScenesGallery(props: ScenesGalleryProps) {
  return <Gallery {...props} sections={NEW_SCENE_SECTIONS} marker="data-new-scenes-gallery" />;
}
