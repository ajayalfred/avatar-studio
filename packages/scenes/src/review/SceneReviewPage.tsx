import { Component, useEffect, useState, type ComponentType, type CSSProperties, type ErrorInfo, type ReactNode } from 'react';
import { SceneProgressOverride } from '../hairline';
import { sceneToken } from '../tokens';

type SceneModule = Record<string, unknown>;

const sceneLoaders = import.meta.glob<SceneModule>(['../scenes/*Scene.tsx', '../hairline/__SampleScene.tsx']);
/** Review-only Factory redesigns (`variants/<slug>/index.tsx`), listed as `Factory-<slug>` until one is chosen. */
const factoryVariantLoaders = import.meta.glob<SceneModule>('../scenes/factory/variants/*/index.tsx');

/** Scene name → lazy module loader; `../scenes/FactoryScene.tsx` → `Factory`. */
const scenes: Record<string, () => Promise<SceneModule>> = Object.fromEntries([
  ...Object.entries(sceneLoaders).map(([file, load]) => [file.split('/').pop()!.replace(/Scene\.tsx$/, ''), load]),
  ...Object.entries(factoryVariantLoaders).map(([file, load]) => [`Factory-${file.split('/').at(-2)}`, load]),
]);
const sceneNames = Object.keys(scenes).sort();

const SHEET_COLUMNS = 4;
const TILE = { width: 360, height: 260 };
const LARGE_TILE = { width: 720, height: 520 };

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; Scene: ComponentType }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

function resolveScene(mod: SceneModule, name: string): ComponentType | null {
  const named = mod[`${name}Scene`] ?? (name.startsWith('Factory-') ? mod.FactoryVariant : undefined);
  if (typeof named === 'function') return named as ComponentType;
  const exported = Object.values(mod).filter((value) => typeof value === 'function');
  return exported.length === 1 ? (exported[0] as ComponentType) : null;
}

function readNumber(raw: string | null, fallback: number, min: number, max: number): number {
  const value = raw === null ? Number.NaN : Number(raw);
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

/** 0 → "0.00", 1/12 → "0.083", 0.25 → "0.25". */
const formatProgress = (p: number) => p.toFixed(3).replace(/0$/, '');

const monoLabel: CSSProperties = {
  margin: 0,
  fontFamily: sceneToken('mono'),
  fontSize: 11,
  lineHeight: '16px',
  color: sceneToken('edge'),
};

class SceneErrorBoundary extends Component<{ onError: (message: string) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError(`${error.message}\n${info.componentStack ?? ''}`.trim());
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function SceneTile({ Scene, progress, size }: { Scene: ComponentType; progress: number; size: typeof TILE }) {
  return (
    <div
      data-review-tile=""
      data-progress={progress}
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: size.width,
        height: size.height,
        borderRadius: 6,
        border: `1px solid ${sceneToken('lo')}`,
        backgroundColor: sceneToken('plate'),
      }}
    >
      <SceneProgressOverride.Provider value={progress}>
        <Scene />
      </SceneProgressOverride.Provider>
    </div>
  );
}

/**
 * Review harness for motion scenes: `/?view=scene-review&scene=<Name>&frames=12&at=0.5`.
 * Renders a contact sheet of frozen frames plus one large frame for frame-by-frame review.
 */
export function SceneReviewPage() {
  const params = new URLSearchParams(window.location.search);
  const sceneName = params.get('scene') ?? '';
  const frames = Math.round(readNumber(params.get('frames'), 12, 1, 48));
  const at = readNumber(params.get('at'), 0.5, 0, 1);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    const load = scenes[sceneName];
    if (!load) {
      setState({ status: 'not-found' });
      return;
    }
    let cancelled = false;
    setState({ status: 'loading' });
    load()
      .then((mod) => {
        if (cancelled) return;
        const Scene = resolveScene(mod, sceneName);
        setState(
          Scene
            ? { status: 'ready', Scene }
            : { status: 'error', message: `No \`${sceneName}Scene\` export (and not exactly one exported function).` },
        );
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: 'error', message: error instanceof Error ? error.message : String(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [sceneName]);

  const reportError = (message: string) => setState({ status: 'error', message });

  return (
    <main
      data-review-root=""
      data-review-status={state.status}
      data-review-scene={sceneName}
      style={{ height: '100vh', width: '100%', overflow: 'auto', padding: 32, backgroundColor: '#ffffff' }}
    >
      {state.status === 'not-found' && (
        <div style={monoLabel}>
          <p style={monoLabel}>
            {sceneName ? `Scene "${sceneName}" not found.` : 'No scene selected.'} Use ?view=scene-review&amp;scene=&lt;Name&gt;&amp;frames=12&amp;at=0.5
          </p>
          <p style={{ ...monoLabel, marginTop: 8 }} data-review-available={sceneNames.join(',')}>
            Available: {sceneNames.length ? sceneNames.join(', ') : '(none yet)'}
          </p>
        </div>
      )}

      {state.status === 'error' && (
        <pre data-review-error="" style={{ ...monoLabel, whiteSpace: 'pre-wrap', color: '#c62828' }}>
          {state.message}
        </pre>
      )}

      {state.status === 'ready' && (
        <SceneErrorBoundary onError={reportError}>
          <p style={{ ...monoLabel, marginBottom: 16 }}>
            {sceneName} · {frames} frames · large at {formatProgress(at)}
          </p>
          <section
            data-review="sheet"
            style={{
              display: 'grid',
              width: 'max-content',
              gap: 16,
              padding: 16,
              gridTemplateColumns: `repeat(${SHEET_COLUMNS}, ${TILE.width}px)`,
              backgroundColor: '#ffffff',
            }}
          >
            {Array.from({ length: frames }, (_, i) => (
              <figure
                key={i}
                style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 4, overflow: 'visible', border: 0, borderRadius: 0 }}
              >
                <figcaption style={{ ...monoLabel, padding: 0, minHeight: 0, border: 0 }}>{formatProgress(i / frames)}</figcaption>
                <SceneTile Scene={state.Scene} progress={i / frames} size={TILE} />
              </figure>
            ))}
          </section>
          <section
            data-review="large"
            style={{
              marginTop: 16,
              display: 'flex',
              width: 'max-content',
              flexDirection: 'column',
              gap: 4,
              padding: 16,
              backgroundColor: '#ffffff',
            }}
          >
            <span style={monoLabel}>{formatProgress(at)}</span>
            <SceneTile Scene={state.Scene} progress={at} size={LARGE_TILE} />
          </section>
        </SceneErrorBoundary>
      )}
    </main>
  );
}
