import { IdeaFactory } from './IdeaFactory.jsx';
import { TeamPlanning } from './TeamPlanning.jsx';
import { EmptyInbox } from './EmptyInbox.jsx';
import { DocumentLibrary } from './DocumentLibrary.jsx';
import { SuccessfulLaunch } from './SuccessfulLaunch.jsx';
import { PausedWorkflow } from './PausedWorkflow.jsx';
import { DailyBriefing, MessageTrigger, TicketToTask, AgentDispatch, OvernightRun, RunHistory } from './AutomationIllustrations.jsx';
import { RoboticAssembly, QualityControl, PackingStation } from './FactoryIllustrations.jsx';
import { WorkflowDecision, ApprovalQueue, WorkflowRetry } from './WorkflowIllustrations.jsx';
import { ProductRoadmap, CalendarSchedule, PriorityBoard } from './PlanningIllustrations.jsx';
import { ShipmentReady, MilestoneReached, ReleaseReady } from './DeliveryIllustrations.jsx';
import { DocumentSearch, OpenNotebook, VersionHistory } from './ContentIllustrations.jsx';
import { TeamConversation, NotificationBell, OutgoingMail } from './CommunicationIllustrations.jsx';

/** Product-feature vocabulary for organizing and extending the illustration catalog. */
export const INK_SCENE_GROUPS = [
  {
    id: 'automation', title: 'Automation',
    description: 'Run agent work on schedules and integration events.',
    features: ['automations', 'scheduling', 'integration triggers', 'worker sessions', 'MCP tools'],
  },
  {
    id: 'factory', title: 'Factory',
    description: 'Make, inspect, and pack finished work.',
    features: ['manufacturing', 'production', 'quality control', 'packing'],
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
  { id: 'idea-factory', name: 'IDEA FACTORY', groupId: 'factory', features: ['idea processing', 'manufacturing', 'agents'], title: 'A factory processing ideas', Illustration: IdeaFactory },
  { id: 'paused-workflow', name: 'PAUSED WORKFLOW', groupId: 'workflows', features: ['workflows', 'paused execution', 'approvals'], title: 'A paused workflow', Illustration: PausedWorkflow },
  { id: 'team-planning', name: 'TEAM PLANNING', groupId: 'planning', features: ['collaboration', 'planning', 'projects'], title: 'A team planning together', Illustration: TeamPlanning },
  { id: 'successful-launch', name: 'SUCCESSFUL LAUNCH', groupId: 'delivery', features: ['releases', 'milestones', 'success'], title: 'A successful launch', Illustration: SuccessfulLaunch },
  { id: 'empty-inbox', name: 'EMPTY INBOX', groupId: 'communication', features: ['inbox', 'notifications', 'empty state'], title: 'An empty inbox', Illustration: EmptyInbox },
  { id: 'document-library', name: 'DOCUMENT LIBRARY', groupId: 'content', features: ['documents', 'knowledge', 'files', 'search'], title: 'A document library', Illustration: DocumentLibrary },
  { id: 'daily-briefing', name: 'DAILY BRIEFING', groupId: 'automation', features: ['automations', 'recurring schedules', 'morning digest'], title: 'Prepare a daily briefing before the first cup of coffee; an unattended desk at sunrise with a checked report', Illustration: DailyBriefing },
  { id: 'message-trigger', name: 'MESSAGE TRIGGER', groupId: 'automation', features: ['automations', 'Slack triggers', 'polling', 'messages'], title: 'An incoming message rings a service bell and sets a task in motion; one conversation becomes completed work', Illustration: MessageTrigger },
  { id: 'ticket-to-task', name: 'TICKET TO TASK', groupId: 'automation', features: ['automations', 'Jira', 'GitHub', 'Linear', 'issue triggers'], title: 'An issue ticket folds into a paper aircraft flying into an agent session that completes the task', Illustration: TicketToTask },
  { id: 'agent-dispatch', name: 'SCHEDULED DISPATCH', groupId: 'automation', features: ['automations', 'scheduling', 'manager session', 'worker sessions', 'dispatch'], title: 'An unattended clock scheduler routes work to three independent agent sessions: completed, running, and queued', Illustration: AgentDispatch },
  { id: 'overnight-run', name: 'OVERNIGHT RUN', groupId: 'automation', features: ['automations', 'unattended execution', 'nightly tasks'], title: 'A person rests beside a working laptop under a crescent moon while the scheduled agent finishes its checklist', Illustration: OvernightRun },
  { id: 'run-history', name: 'RUN HISTORY', groupId: 'automation', features: ['automations', 'run history', 'completed tasks', 'scheduling'], title: 'Two clearly separated completed-run records beside a clock, with a visible earlier check and one dominant current sheet', Illustration: RunHistory },
  { id: 'robotic-assembly', name: 'ROBOTIC ASSEMBLY', groupId: 'factory', features: ['assembly', 'manufacturing', 'robotics'], title: 'A robotic assembly line', Illustration: RoboticAssembly },
  { id: 'quality-control', name: 'QUALITY CONTROL', groupId: 'factory', features: ['quality control', 'inspection', 'production'], title: 'Checking product quality', Illustration: QualityControl },
  { id: 'packing-station', name: 'PACKING STATION', groupId: 'factory', features: ['packing', 'wrapping', 'production'], title: 'A parcel packing station', Illustration: PackingStation },
  { id: 'workflow-decision', name: 'WORKFLOW DECISION', groupId: 'workflows', features: ['branching', 'conditions', 'workflows'], title: 'A workflow choosing its next step', Illustration: WorkflowDecision },
  { id: 'approval-queue', name: 'APPROVAL QUEUE', groupId: 'workflows', features: ['approvals', 'handoffs', 'workflows'], title: 'An approval moving work forward', Illustration: ApprovalQueue },
  { id: 'workflow-retry', name: 'WORKFLOW RETRY', groupId: 'workflows', features: ['retry', 'recovery', 'workflows'], title: 'A workflow retrying a step', Illustration: WorkflowRetry },
  { id: 'product-roadmap', name: 'PRODUCT ROADMAP', groupId: 'planning', features: ['roadmaps', 'goals', 'planning'], title: 'Mapping a product roadmap', Illustration: ProductRoadmap },
  { id: 'calendar-schedule', name: 'CALENDAR SCHEDULE', groupId: 'planning', features: ['calendar', 'scheduling', 'planning'], title: 'Making room on the calendar', Illustration: CalendarSchedule },
  { id: 'priority-board', name: 'PRIORITY BOARD', groupId: 'planning', features: ['priorities', 'tasks', 'planning'], title: 'Putting priorities in order', Illustration: PriorityBoard },
  { id: 'shipment-ready', name: 'SHIPMENT READY', groupId: 'delivery', features: ['shipping', 'fulfillment', 'delivery'], title: 'A shipment ready to go', Illustration: ShipmentReady },
  { id: 'milestone-reached', name: 'MILESTONE REACHED', groupId: 'delivery', features: ['milestones', 'achievement', 'delivery'], title: 'Reaching a milestone', Illustration: MilestoneReached },
  { id: 'release-ready', name: 'RELEASE READY', groupId: 'delivery', features: ['releases', 'shipping', 'delivery'], title: 'A release ready to ship', Illustration: ReleaseReady },
  { id: 'document-search', name: 'DOCUMENT SEARCH', groupId: 'content', features: ['search', 'discovery', 'documents'], title: 'Finding the right document', Illustration: DocumentSearch },
  { id: 'open-notebook', name: 'OPEN NOTEBOOK', groupId: 'content', features: ['knowledge', 'notes', 'documentation'], title: 'Knowledge in an open notebook', Illustration: OpenNotebook },
  { id: 'version-history', name: 'VERSION HISTORY', groupId: 'content', features: ['versions', 'history', 'documents'], title: "Keeping a document's version history", Illustration: VersionHistory },
  { id: 'team-conversation', name: 'TEAM CONVERSATION', groupId: 'communication', features: ['team chat', 'conversation', 'collaboration'], title: 'A team conversation', Illustration: TeamConversation },
  { id: 'notification-bell', name: 'NOTIFICATION BELL', groupId: 'communication', features: ['notifications', 'updates', 'messages'], title: 'A useful notification arrives', Illustration: NotificationBell },
  { id: 'outgoing-mail', name: 'OUTGOING MAIL', groupId: 'communication', features: ['email', 'sending', 'messages'], title: 'Sending a clear message', Illustration: OutgoingMail },
];

/** Stable semantic IDs; display numbers follow group order. Also supplies SVG exports. */
export const INK_SCENES = INK_SCENE_GROUPS.flatMap(group => illustrations.filter(scene => scene.groupId === group.id))
  .map((scene, index) => ({ ...scene, label: `${String(index + 1).padStart(2, '0')} · ${scene.name}` }));
