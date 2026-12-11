// Synthetic demo data. Replace with the real agent/room API.
const now = Date.now();
const ago = (min) => new Date(now - min * 60_000);

let n = 0;
const m = (from, text, min, extra = {}) => ({ id: `m${++n}`, from, text, time: ago(min), ...extra });

export const me = { name: 'Sam Rivera', initials: 'SR' };

export const agents = [
  {
    id: 'doc-summarizer', name: 'Document Summarizer', icon: 'telescope', hue: 162,
    desc: 'Answers questions about the files in a folder you choose.',
    status: 'idle', unread: 0, workspace: 'files',
    sources: [{ id: 's1', label: '~/Downloads', kind: 'folder', on: true }, { id: 's2', label: 'SharePoint · Team Docs', kind: 'tool', on: false }],
    routines: [{ id: 'r1', title: 'Morning digest', when: 'Weekdays at 8:30 AM', on: true }, { id: 'r2', title: 'Clean up summaries', when: 'Fridays at 5:00 PM', on: false }],
    instructions: 'Read new files in the folder. Summarize each in five bullets, flag deadlines and owners, and answer follow-up questions with page references.',
    suggestions: ['Summarize the newest file in Downloads', 'Which documents mention a deadline this week?', 'Compare the two vendor proposals', 'Draft an email with the key points of the Q4 plan'],
    thread: [
      m('user', 'What changed in the vendor contract I downloaded this morning?', 52),
      m('agent', 'Three things changed compared with last year’s version: the renewal moved from 12 to 24 months, the price cap went from 3% to 5% per year, and support response time dropped from 8 to 4 business hours.', 51),
      m('agent', 'The termination notice is still 90 days. Legal review is due Friday according to the cover email.', 51, { file: { name: 'Vendor-Contract-2027.pdf', meta: '18 pages · 2.4 MB' } }),
      m('user', 'Great. Add those three points to my notes for the Thursday sync.', 49),
      m('agent', 'Done. I added them under “Vendor renewal” in Thursday-sync.md, with page references 4, 7 and 11.', 48),
    ],
  },
  {
    id: 'jira-triage', name: 'Jira Triage', icon: 'rover', hue: 28,
    desc: 'Sorts new tickets by severity and assigns an owner.',
    status: 'running', unread: 0, workspace: 'board',
    sources: [{ id: 's1', label: 'Jira · PLAT project', kind: 'tool', on: true }],
    routines: [{ id: 'r1', title: 'Triage sweep', when: 'Every hour, 8 AM – 6 PM', on: true }],
    instructions: 'Every hour, read new PLAT tickets. Set severity, add the component label, and assign the on-call owner. Post blockers to #plat-oncall.',
    suggestions: ['What is blocking the release?', 'Show tickets with no owner', 'Summarize this week’s bugs'],
    thread: [
      m('agent', 'Hourly sweep finished. 1 new P2 blocker (PLAT-4412, login timeout on SSO) assigned to Dana. 3 new bugs labeled and queued.', 6),
    ],
  },
  {
    id: 'teams-bot', name: 'Teams Bot', icon: 'dish', hue: 286,
    desc: 'Watches your Teams chats and flags what needs you.',
    status: 'idle', unread: 1, workspace: 'chat',
    sources: [{ id: 's1', label: 'Microsoft Teams', kind: 'tool', on: true }],
    routines: [{ id: 'r1', title: 'Chat check', when: 'Every 30 minutes', on: true }],
    instructions: 'Check my Teams chats every 30 minutes. Tell me about anything that asks me a direct question or mentions a deadline. Ignore channel chatter.',
    suggestions: ['Anything urgent since lunch?', 'Who is waiting on me?'],
    thread: [
      m('agent', 'One new non-urgent message: Priya asked if the model review can move to Thursday. No deadline mentioned.', 14),
    ],
  },
  {
    id: 'email-manager', name: 'Email Manager', icon: 'capsule', hue: 236,
    desc: 'Sorts your inbox and drafts replies for you to approve.',
    status: 'paused', unread: 0, workspace: 'mail',
    sources: [{ id: 's1', label: 'Outlook · Inbox', kind: 'tool', on: true }],
    routines: [{ id: 'r1', title: 'Inbox cleanup', when: 'Weekdays at 6:00 PM', on: false }],
    instructions: 'Sort new mail into Action, Read later and FYI. Draft replies for Action items but never send without my approval.',
    suggestions: ['Draft replies for today’s Action emails', 'What did I miss this morning?'],
    thread: [
      m('agent', 'Inbox at zero. 2 drafted replies are waiting for your approval in Drafts.', 60 * 26),
      m('agent', 'Paused as you asked. I’ll pick up again when you resume me.', 60 * 25),
    ],
  },
  {
    id: 'meeting-prep', name: 'Meeting Prep', icon: 'moon', hue: 196,
    desc: 'Builds a one-page brief before each meeting.',
    status: 'idle', unread: 0, workspace: 'files',
    sources: [{ id: 's1', label: 'Outlook · Calendar', kind: 'tool', on: true }, { id: 's2', label: '~/Documents/Notes', kind: 'folder', on: true }],
    routines: [{ id: 'r1', title: 'Brief before meetings', when: '30 minutes before each meeting', on: true }],
    instructions: 'Thirty minutes before a meeting, collect the agenda, last notes with the same people, and open action items into a one-page brief.',
    suggestions: ['Prep me for my 3 PM', 'What did we agree last time with the vendor?'],
    thread: [m('agent', 'Your brief for “Vendor renewal sync” (Thu 10:00) is ready: agenda, last decisions, and 2 open action items.', 60 * 3)],
  },
  {
    id: 'metrics-watch', name: 'Metrics Watch', icon: 'galaxy', hue: 132,
    desc: 'Checks the weekly numbers and explains what moved.',
    status: 'idle', unread: 0, workspace: 'board',
    sources: [{ id: 's1', label: 'Weekly-KPIs.xlsx', kind: 'folder', on: true }],
    routines: [{ id: 'r1', title: 'Weekly report', when: 'Mondays at 9:00 AM', on: true }],
    instructions: 'Every Monday, compare this week’s KPIs with last week. Explain any change over 5% in two sentences.',
    suggestions: ['What moved most last week?', 'Chart ticket volume for the last 8 weeks'],
    thread: [m('agent', 'Weekly report: tickets resolved +12%, first response time −18 minutes. Nothing needs action.', 60 * 24 * 2)],
  },
  {
    id: 'expense-helper', name: 'Expense Helper', icon: 'lander', hue: 338,
    desc: 'Codes receipts and fills in your expense report.',
    status: 'idle', unread: 0, workspace: 'files',
    sources: [{ id: 's1', label: '~/Documents/Receipts', kind: 'folder', on: true }],
    routines: [],
    instructions: 'Read new receipts, code them to the right category, and add them to the open expense report. Ask me when a receipt is unclear.',
    suggestions: ['Add this week’s receipts', 'Which receipts need a note?'],
    thread: [m('agent', 'Receipts coded. One needs a business purpose: the 42.80 taxi on Tuesday.', 60 * 24 * 3)],
  },
  {
    id: 'research-assistant', name: 'Research Assistant', icon: 'planet', hue: 52,
    desc: 'Reads articles and reports and gives you the short version.',
    status: 'idle', unread: 0, workspace: 'files',
    sources: [{ id: 's1', label: '~/Documents/Research', kind: 'folder', on: true }],
    routines: [],
    instructions: 'Read what I share and answer in plain language. Quote the source for every claim.',
    suggestions: ['Summarize the three newest reports', 'What do these reports disagree on?', 'Explain this paper like I’m new to the topic', 'Build a reading list on AI agents at work'],
    thread: [],
  },
];

export const rooms = [
  {
    id: 'room-q4', name: 'Q4 Launch', members: ['Priya Shah', 'jira-triage', 'teams-bot'], unread: 0,
    thread: [
      m('Priya Shah', 'Can we confirm the SSO blocker is fixed before Thursday?', 95),
      m('jira-triage', 'PLAT-4412 is assigned to Dana and marked In progress. I’ll post here when it moves to Done.', 94),
      m('user', 'Thanks. Let’s keep the launch date unless it slips past Wednesday.', 90),
    ],
  },
  {
    id: 'room-support', name: 'Support Rotation', members: ['Marcus Lee', 'email-manager'], unread: 0,
    thread: [m('Marcus Lee', 'I swapped Friday with Ana, the calendar is updated.', 60 * 28)],
  },
];

// Canned replies for the template; a real build streams from the agent runtime.
export const replies = {
  default: [
    'On it. I checked the sources you connected and here’s the short version: nothing urgent, two items worth a look today, and one question for you at the end.',
    'Done. I saved the result next to the original file and added a summary at the top so you can skim it in under a minute.',
  ],
  'research-assistant': [
    'I read the three newest reports in Research. They agree that agents save the most time on repetitive inbox and ticket work, and disagree on how much review people still need to do. I can make a one-page comparison if that helps.',
  ],
};

// What each agent's workspace preview shows, and its next scheduled run (short label).
const extras = {
  'doc-summarizer': { next: '8:30 AM', peek: ['Vendor-Contract-2027.pdf', 'Q4-Plan-v3.docx', 'Offsite-agenda.pdf', 'Invoice-88213.pdf', 'Thursday-sync.md'] },
  'jira-triage': { next: '11:00 PM', peek: { cols: [['To do', ['PLAT-4415 Export fails', 'PLAT-4416 Typo in footer']], ['Doing', ['PLAT-4412 SSO timeout']], ['Done', ['PLAT-4398 Cache miss', 'PLAT-4401 Retry loop']]] } },
  'teams-bot': { next: '10:48 PM', peek: ['Priya: can the model review move to Thu?', 'Marcus: rotation swapped', '#launch: 14 new messages', 'Ana: thanks!'] },
  'email-manager': { next: '6:00 PM', peek: ['Re: Vendor renewal terms', 'Draft: Offsite logistics', 'Expense report approved', 'Weekly digest', 'Your order has shipped'] },
  'meeting-prep': { next: 'Thu 9:30', peek: ['Vendor renewal sync · Thu 10:00', 'Agenda.docx', 'Notes 2026-11-30.md', 'Action items (2 open)'] },
  'metrics-watch': { next: 'Mon 9:00', peek: ['Tickets resolved  +12%', 'First response  −18 min', 'Backlog  −4%', 'CSAT  4.6'] },
  'expense-helper': { peek: ['Taxi 42.80 · needs a note', 'Lunch 18.20 · Meals', 'Hotel 412.00 · Lodging', 'Parking 9.00 · Travel'] },
  'research-assistant': { peek: ['AI-at-work-2026.pdf', 'Agent-adoption-survey.pdf', 'Automation-ROI.pdf', 'Reading-list.md'] },
};
for (const a of agents) Object.assign(a, extras[a.id]);
