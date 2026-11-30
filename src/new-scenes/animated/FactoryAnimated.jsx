import { useEffect, useLayoutEffect, useRef } from 'react';
import { DetailedIdeaFactory } from '../illustrations/IdeaFactory.jsx';
import { ReleaseCrew } from '../illustrations/FactoryIllustrations.jsx';
import { DivideTheTask, SharedCodebase, SeparateWorkspaces, ResumeHere, ChooseAnApproach, ShowTheWorkingResult } from '../illustrations/FactoryConceptScenes.jsx';
import { BriefToFeature, BugsToFix, DataToReport, WireframeToInterface, CodeToBuild, DocumentsToAnswer, ContributionsToRelease } from '../illustrations/FactoryProductionScenes.jsx';
import { createBriefingController } from './briefing-controller.js';
import { bindFactoryArtwork } from './factory-motion.js';

export const FACTORY_ARTWORK = {
  'idea-factory': DetailedIdeaFactory, 'divide-the-task': DivideTheTask, 'shared-codebase': SharedCodebase,
  'separate-workspaces': SeparateWorkspaces, 'resume-here': ResumeHere, 'choose-an-approach': ChooseAnApproach,
  'show-the-working-result': ShowTheWorkingResult, 'release-crew': ReleaseCrew,
  'brief-to-feature': BriefToFeature, 'bugs-to-fix': BugsToFix, 'data-to-report': DataToReport,
  'wireframe-to-interface': WireframeToInterface, 'code-to-build': CodeToBuild,
  'documents-to-answer': DocumentsToAnswer, 'contributions-to-release': ContributionsToRelease,
};

/** Reuse the approved canonical React drawing for both Studio and package motion. */
export function FactoryArtwork({ scene, ...props }) {
  const Artwork = FACTORY_ARTWORK[scene];
  return <Artwork {...props} />;
}

export function FactoryAnimated({ scene, paused, replayToken, onReducedMotion }) {
  const host = useRef(null), controller = useRef(null);
  useLayoutEffect(() => {
    controller.current = createBriefingController(host.current, { onReducedMotion, bindArtwork: node => bindFactoryArtwork(node, scene) });
    return () => { controller.current.destroy(); controller.current = null; };
  }, [scene, onReducedMotion]);
  useEffect(() => { controller.current?.setPaused(paused); }, [paused]);
  useEffect(() => { controller.current?.replay(); }, [replayToken]);
  return <div ref={host} className="new-scenes-motion-artwork"><FactoryArtwork scene={scene} /></div>;
}
