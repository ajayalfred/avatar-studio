import { FactoryIllustration } from './factory/FactoryIllustration.jsx';
import './new-scenes.css';

/** Local illustration studies, independent of the existing @omnitar/scenes library. */
export function NewScenesGallery({ layout = 'grid' }) {
  return (
    <div className="new-scenes-gallery" data-new-scenes-gallery="" data-layout={layout}>
      <section className="new-scenes-section" aria-label="Factory ink study">
        <h2 className="new-scenes-heading">FACTORY · INK STUDY</h2>
        <div className="new-scenes-grid">
          <article className="new-scenes-tile" data-new-scene-tile="factory-ink">
            <span className="new-scenes-tile-label" aria-hidden="true">02 · FACTORY</span>
            <span className="new-scenes-tile-status" aria-hidden="true">STILL STUDY · 01</span>
            <FactoryIllustration />
          </article>
        </div>
      </section>
    </div>
  );
}
