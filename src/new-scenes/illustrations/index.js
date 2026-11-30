import { GoalCompass, ScopeLens, TimeBlocks, PriorityBalance, PlanShelter, RoomToGrow } from './PlanningExpansion.jsx';
import { FinishLine, ReadyHandoff, ReleaseWindow, SignedSent, SoftLanding, LiveBeacon } from './DeliveryExpansion.jsx';
import { DetailedIdeaFactory } from './IdeaFactory.jsx';
import { TeamPlanning } from './TeamPlanning.jsx';
import { EmptyInbox } from './EmptyInbox.jsx';
import { DocumentLibrary } from './DocumentLibrary.jsx';
import { SuccessfulLaunch } from './SuccessfulLaunch.jsx';
import { PausedWorkflow } from './PausedWorkflow.jsx';
import { DailyBriefing, MessageTrigger, TicketToTask, AgentDispatch, OvernightRun, RunHistory } from './AutomationIllustrations.jsx';
import { ReleaseCrew } from './FactoryIllustrations.jsx';
import { DivideTheTask, SharedCodebase, SeparateWorkspaces, ResumeHere, ChooseAnApproach, ShowTheWorkingResult } from './FactoryConceptScenes.jsx';
import { BriefToFeature, BugsToFix, DataToReport, WireframeToInterface, CodeToBuild, DocumentsToAnswer, ContributionsToRelease } from './FactoryProductionScenes.jsx';
import { WorkflowDecision } from './WorkflowIllustrations.jsx';
import { ProductRoadmap } from './PlanningIllustrations.jsx';
import { MilestoneReached } from './DeliveryIllustrations.jsx';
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
    id: 'factory', title: 'Agent Factory', artworkScale: 1.15,
    description: 'Spin up teams of agents to resolve one software engineering task.',
    features: ['agent teams', 'software engineering', 'implementation', 'testing', 'review', 'integration'],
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

export const LEGACY_FACTORY_SCENES = [
  { id: 'divide-the-task', name: 'DIVIDE THE TASK', groupId: 'factory', features: ['agent teams', 'task decomposition', 'software engineering'], title: 'A folded engineering brief with a clear issue header and requirements branches into two code contribution sheets', Illustration: DivideTheTask },
  { id: 'shared-codebase', name: 'ONE SHARED CODEBASE', groupId: 'factory', features: ['agent teams', 'parallel implementation', 'shared repository'], title: 'Two folded code files descend into one shallow repository filecase with an open rim, return wall and index slot', Illustration: SharedCodebase },
  { id: 'separate-workspaces', name: 'SEPARATE WORKSPACES', groupId: 'factory', features: ['agent teams', 'isolated workspaces', 'parallel implementation'], title: 'Two independent open coding terminals, each with its own bounded screen and shallow base, sit apart without a shared connection', Illustration: SeparateWorkspaces },
  { id: 'resume-here', name: 'RESUME HERE', groupId: 'factory', features: ['agent teams', 'checkpoints', 'resume', 'completed work'], title: 'An open engineering notebook preserves checked code on the left and marks the next code block on the right with a fitted bookmark', Illustration: ResumeHere },
  { id: 'choose-an-approach', name: 'CHOOSE ONE APPROACH', groupId: 'factory', features: ['agent teams', 'alternative approaches', 'comparison', 'selection'], title: 'Three physical implementation sheets compare distinct broad layouts; one selected split-view proposal is pulled forward', Illustration: ChooseAnApproach },
  { id: 'show-the-working-result', name: 'SHOW THE WORKING RESULT', groupId: 'factory', features: ['agent teams', 'proof of work', 'running-app evidence', 'source change', 'review'], title: 'A shallow running-app window realizes the selected split-view layout and has its source-change tag attached to the frame', Illustration: ShowTheWorkingResult },
];

const illustrations = [
  { id: 'idea-factory', name: 'IDEA FACTORY', groupId: 'factory', features: ['idea processing', 'manufacturing', 'agents'], title: 'A factory processing ideas with a small roof piston, a gear and three status dots', exportName: 'IdeaFactory', Illustration: DetailedIdeaFactory },
  { id: 'release-crew', name: 'RELEASE CREW', groupId: 'factory', features: ['agent teams', 'release', 'software fixes', 'deployment'], title: 'Preserve the original software rocket and place it on a central three-quarter launch platform, with its original launch platform and attached supports in the perspective of Idea Factory', Illustration: ReleaseCrew },
  { id: 'brief-to-feature', name: 'BRIEF TO FEATURE', groupId: 'factory', features: ['requirements', 'implementation'], title: 'A folded feature brief enters a build house and a working application emerges', Illustration: BriefToFeature },
  { id: 'bugs-to-fix', name: 'BUGS TO FIX', groupId: 'factory', features: ['bug reports', 'software fixes'], title: 'A bug report enters transformation works and repaired code emerges', Illustration: BugsToFix },
  { id: 'data-to-report', name: 'DATA TO REPORT', groupId: 'factory', features: ['data processing', 'reports'], title: 'Raw table sheets enter a build house and a bound chart report emerges', Illustration: DataToReport },
  { id: 'wireframe-to-interface', name: 'WIREFRAME TO INTERFACE', groupId: 'factory', features: ['wireframes', 'implementation'], title: 'A wireframe enters transformation works and the same layout emerges as a finished interface', Illustration: WireframeToInterface },
  { id: 'code-to-build', name: 'CODE TO TESTED BUILD', groupId: 'factory', features: ['testing', 'software builds'], title: 'Source code enters an assembly hall and a checked software build emerges', Illustration: CodeToBuild },
  { id: 'documents-to-answer', name: 'DOCUMENTS TO ANSWER', groupId: 'factory', features: ['documents', 'synthesis'], title: 'Reference documents enter a build house and a sourced answer emerges', Illustration: DocumentsToAnswer },
  { id: 'contributions-to-release', name: 'CONTRIBUTIONS TO RELEASE', groupId: 'factory', features: ['agent teams', 'integration'], title: 'Separate code contributions enter an assembly hall and one integrated application emerges', Illustration: ContributionsToRelease },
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
  { id: 'workflow-decision', name: 'WORKFLOW DECISION', groupId: 'workflows', features: ['branching', 'conditions', 'workflows'], title: 'A workflow choosing its next step', Illustration: WorkflowDecision },
  { id: 'product-roadmap', name: 'PRODUCT ROADMAP', groupId: 'planning', features: ['roadmaps', 'goals', 'planning'], title: 'Mapping a product roadmap', Illustration: ProductRoadmap },
  { id: 'milestone-reached', name: 'MILESTONE REACHED', groupId: 'delivery', features: ['milestones', 'achievement', 'delivery'], title: 'Reaching a milestone', Illustration: MilestoneReached },
  { id: 'document-search', name: 'DOCUMENT SEARCH', groupId: 'content', features: ['search', 'discovery', 'documents'], title: 'Finding the right document', Illustration: DocumentSearch },
  { id: 'open-notebook', name: 'OPEN NOTEBOOK', groupId: 'content', features: ['knowledge', 'notes', 'documentation'], title: 'Knowledge in an open notebook', Illustration: OpenNotebook },
  { id: 'version-history', name: 'VERSION HISTORY', groupId: 'content', features: ['versions', 'history', 'documents'], title: "Keeping a document's version history", Illustration: VersionHistory },
  { id: 'team-conversation', name: 'TEAM CONVERSATION', groupId: 'communication', features: ['team chat', 'conversation', 'collaboration'], title: 'A team conversation', Illustration: TeamConversation },
  { id: 'notification-bell', name: 'NOTIFICATION BELL', groupId: 'communication', features: ['notifications', 'updates', 'messages'], title: 'A useful notification arrives', Illustration: NotificationBell },
  { id: 'outgoing-mail', name: 'OUTGOING MAIL', groupId: 'communication', features: ['email', 'sending', 'messages'], title: 'Sending a clear message', Illustration: OutgoingMail },
  { id: 'goal-compass', name: 'GOAL COMPASS', groupId: 'planning', features: ['planning', 'goals', 'direction'], title: 'An oversized drafting compass sets a direction on a broad engineering plan toward one goal', Illustration: GoalCompass },
  { id: 'scope-lens', name: 'SCOPE LENS', groupId: 'planning', features: ['planning', 'scope', 'focus'], title: 'A broad inspection lens isolates one accent room within a larger floor plan', Illustration: ScopeLens },
  { id: 'time-blocks', name: 'TIME BLOCKS', groupId: 'planning', features: ['planning', 'time allocation', 'focus'], title: 'Three generous solid time blocks occupy separate spaces on an angled planning sheet, with one protected focus block', Illustration: TimeBlocks },
  { id: 'priority-balance', name: 'PRIORITY BALANCE', groupId: 'planning', features: ['planning', 'priorities', 'tradeoffs'], title: 'A balance weighs one substantial accent priority against a stack of later tasks', Illustration: PriorityBalance },
  { id: 'plan-shelter', name: 'PLAN SHELTER', groupId: 'planning', features: ['planning', 'risks', 'preparation'], title: 'One generous accent umbrella protects a folded engineering plan from a few raindrops', Illustration: PlanShelter },
  { id: 'room-to-grow', name: 'ROOM TO GROW', groupId: 'planning', features: ['planning', 'scope expansion', 'design'], title: 'An accordion plan unfolds one new accent panel while a broad pencil rests beside the leading fold', Illustration: RoomToGrow },
  { id: 'finish-line', name: 'FINISH LINE', groupId: 'delivery', features: ['delivery', 'completion', 'finished work'], title: 'One checked software parcel crosses a broad finish ribbon between two posts', Illustration: FinishLine },
  { id: 'ready-handoff', name: 'READY HANDOFF', groupId: 'delivery', features: ['delivery', 'handoffs', 'approved result'], title: 'A signed software folio with one checked tag rests on a counter ready for its next owner', Illustration: ReadyHandoff },
  { id: 'release-window', name: 'RELEASE WINDOW', groupId: 'delivery', features: ['delivery', 'release', 'publishing'], title: 'An approved code sheet leaves through an open casement window with one accent shutter', Illustration: ReleaseWindow },
  { id: 'signed-sent', name: 'SIGNED AND SENT', groupId: 'delivery', features: ['delivery', 'signoff', 'sending'], title: 'An oversized fountain pen signs a clean completed document above a checked outgoing envelope', Illustration: SignedSent },
  { id: 'soft-landing', name: 'SOFT LANDING', groupId: 'delivery', features: ['delivery', 'safe rollout', 'arrival'], title: 'A broad accent parachute brings one checked software parcel safely down', Illustration: SoftLanding },
  { id: 'live-beacon', name: 'LIVE BEACON', groupId: 'delivery', features: ['delivery', 'live release', 'broadcast'], title: 'A signal mast broadcasts from a checked software module to show the release is live', Illustration: LiveBeacon },
];

/** Stable semantic IDs; display numbers follow group order. Also supplies SVG exports. */
export const INK_SCENES = INK_SCENE_GROUPS.flatMap(group => illustrations.filter(scene => scene.groupId === group.id))
  .map((scene, index) => ({ ...scene, label: `${String(index + 1).padStart(2, '0')} · ${scene.name}` }));
