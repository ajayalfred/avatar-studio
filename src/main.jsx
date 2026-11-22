import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './avatar/avatar.css';
import '@omnitar/react/styles.css';
import './orb/orb.css';

const SceneReviewPage = lazy(() => import('@omnitar/scenes/review').then(module => ({ default: module.SceneReviewPage })));
const reviewing = new URLSearchParams(window.location.search).get('view') === 'scene-review';

createRoot(document.getElementById('root')).render(<StrictMode>{reviewing ? <Suspense fallback={null}><SceneReviewPage /></Suspense> : <App />}</StrictMode>);
