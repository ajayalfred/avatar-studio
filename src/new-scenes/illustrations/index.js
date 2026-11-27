import { IdeaFactory } from './IdeaFactory.jsx';
import { TeamPlanning } from './TeamPlanning.jsx';
import { EmptyInbox } from './EmptyInbox.jsx';
import { DocumentLibrary } from './DocumentLibrary.jsx';
import { SuccessfulLaunch } from './SuccessfulLaunch.jsx';
import { PausedWorkflow } from './PausedWorkflow.jsx';

/** Product-feature vocabulary for organizing and extending the illustration catalog. */
export const INK_SCENE_GROUPS = [
  {
    id: 'automation', title: 'Automation',
    description: 'Turn ideas into actions.',
    features: ['automations', 'integrations', 'agents'],
  },
  {
    id: 'workflows', title: 'Workflows',
    description: 'Connect steps and manage execution.',
    features: ['workflows', 'execution', 'approvals'],
  },
  {
    id: 'planning', title: 'Planning',
    description: 'Plan work together.',
    features: ['projects', 'planning', 'collaboration', 'roadmaps'],
  },
  {
    id: 'delivery', title: 'Delivery',
    description: 'Reach milestones and ship.',
    features: ['milestones', 'releases', 'launches'],
  },
  {
    id: 'content', title: 'Content',
    description: 'Organize shared knowledge.',
    features: ['documents', 'knowledge', 'files', 'search'],
  },
  {
    id: 'communication', title: 'Communication',
    description: 'Keep messages organized.',
    features: ['inbox', 'notifications', 'messages'],
  },
];

const illustrations = [
  { id: 'idea-factory', name: 'IDEA FACTORY', groupId: 'automation', features: ['idea processing', 'automations', 'agents'], title: 'A factory processing ideas', Illustration: IdeaFactory },
  { id: 'paused-workflow', name: 'PAUSED WORKFLOW', groupId: 'workflows', features: ['workflows', 'paused execution', 'approvals'], title: 'A paused workflow', Illustration: PausedWorkflow },
  { id: 'team-planning', name: 'TEAM PLANNING', groupId: 'planning', features: ['collaboration', 'planning', 'projects'], title: 'A team planning together', Illustration: TeamPlanning },
  { id: 'successful-launch', name: 'SUCCESSFUL LAUNCH', groupId: 'delivery', features: ['releases', 'milestones', 'success'], title: 'A successful launch', Illustration: SuccessfulLaunch },
  { id: 'empty-inbox', name: 'EMPTY INBOX', groupId: 'communication', features: ['inbox', 'notifications', 'empty state'], title: 'An empty inbox', Illustration: EmptyInbox },
  { id: 'document-library', name: 'DOCUMENT LIBRARY', groupId: 'content', features: ['documents', 'knowledge', 'files', 'search'], title: 'A document library', Illustration: DocumentLibrary },
];

/** Stable semantic IDs; display numbers follow group order. Also supplies SVG exports. */
export const INK_SCENES = INK_SCENE_GROUPS.flatMap(group => illustrations.filter(scene => scene.groupId === group.id))
  .map((scene, index) => ({ ...scene, label: `${String(index + 1).padStart(2, '0')} · ${scene.name}` }));
