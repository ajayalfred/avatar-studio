import { FactoryIllustration } from './factory/FactoryIllustration.jsx';
import { FactoryFlatIllustration } from './factory/FactoryFlatIllustration.jsx';
import './new-scenes.css';

/** Every New Scenes illustration comes as a pair: an isometric view and a flat front view. */
export const NEW_SCENES = [
  {
    id: 'factory',
    label: '02 · FACTORY',
    views: [
      { id: 'isometric', label: 'ISOMETRIC', Illustration: FactoryIllustration },
      { id: 'flat', label: 'FLAT FRONT', Illustration: FactoryFlatIllustration },
    ],
  },
];

/** Local illustration studies, independent of the existing @omnitar/scenes library. */
export function NewScenesGallery({ layout = 'grid' }) {
  return (
    <div className="new-scenes-gallery" data-new-scenes-gallery="" data-layout={layout}>
      {NEW_SCENES.map(scene => (
        <section key={scene.id} className="new-scenes-section" aria-label={`${scene.label} views`}>
          <h2 className="new-scenes-heading">{scene.label}</h2>
          <div className="new-scenes-grid">
            {scene.views.map(({ id, label, Illustration }) => (
              <article key={id} className="new-scenes-tile" data-new-scene-tile={scene.id} data-scene-view={id}>
                <span className="new-scenes-tile-label" aria-hidden="true">{label}</span>
                <Illustration />
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
