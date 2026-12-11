// Demo data. Synthetic: names, numbers and messages are invented. Swap for the agent API.

export const me = { id: 'me', name: 'Jordan Lee', initials: 'JL' };

export const people = {
  priya: { id: 'priya', name: 'Priya Raman', initials: 'PR' },
  marco: { id: 'marco', name: 'Marco Ruiz', initials: 'MR' },
  dana: { id: 'dana', name: 'Dana Okafor', initials: 'DO' },
};

export const SOURCES = ['Outlook mail', 'Calendar', 'Teams', 'Jira', 'Documents folder'];
export const SCHEDULES = ['Only when I run it', 'Every weekday', 'Every day', 'Every week'];

// status: running | idle | paused | failed
export const agents = [
  {
    id: 'brief', name: 'Morning Brief', icon: 'orbit', tint: 'cyan', status: 'running',
    doing: 'Reading 38 new emails',
    description: 'Reads overnight email and your calendar, then posts a summary before you start.',
    instructions: 'Every weekday, read my unread email and today\'s calendar. List what needs a reply today, with the deadline. Keep it under 150 words. Never send email; save drafts only.',
    schedule: 'Every weekday', time: '07:30', next: 'Tomorrow 7:30 AM', last: 'Today 7:30 AM',
    sources: ['Outlook mail', 'Calendar'],
    runs: [['Today 7:30 AM', '4 min'], ['Yesterday 7:30 AM', '3 min'], ['Mon 7:30 AM', '3 min']],
  },
  {
    id: 'jira', name: 'Jira Sweeper', icon: 'rocket', tint: 'blue', status: 'idle',
    description: 'Closes stale tickets in your projects and flags the ones that need a decision.',
    instructions: 'In SAT-BUS and GND-OPS, find tickets with no update for 30 days. Close the ones marked Done in comments. List the rest for me with one line each.',
    schedule: 'Every day', time: '16:00', next: 'Today 4:00 PM', last: 'Yesterday 4:02 PM',
    sources: ['Jira'],
    runs: [['Yesterday 4:00 PM', '6 min'], ['Mon 4:00 PM', '5 min']],
  },
  {
    id: 'teams', name: 'Teams Digest', icon: 'satellite-dish', tint: 'violet', status: 'paused',
    description: 'Summarizes the channels you follow into one daily digest.',
    instructions: 'Summarize #program-office, #thermal and #launch-ops. Skip bot messages. Mention me only when someone asks me something.',
    schedule: 'Every weekday', time: '12:00', next: '', last: 'Mon 12:00 PM',
    sources: ['Teams'],
    runs: [['Mon 12:00 PM', '2 min'], ['Fri 12:00 PM', '2 min']],
  },
  {
    id: 'contracts', name: 'Contract Reader', icon: 'telescope', tint: 'orange', status: 'failed',
    error: 'Couldn\'t open Vendor 7 MSA.pdf. Another program has the file open.',
    description: 'Reads new contracts in your folder and flags clauses that need legal review.',
    instructions: 'Watch Documents\\Contracts. For each new file, list indemnity, liability cap and termination clauses that differ from our standard terms.',
    schedule: 'Every week', time: '09:00', next: 'Fri 9:00 AM', last: 'Mon 9:00 AM',
    sources: ['Documents folder'],
    runs: [['Mon 9:00 AM', 'Failed'], ['Dec 1 9:00 AM', '7 min']],
  },
  {
    id: 'timesheet', name: 'Timesheet Helper', icon: 'moon', tint: 'green', status: 'idle',
    description: 'Fills in your weekly timesheet from your calendar for you to check.',
    instructions: 'Every Friday, draft my timesheet from calendar events, by charge code. Leave it unsubmitted for me to review.',
    schedule: 'Every week', time: '15:00', next: 'Fri 3:00 PM', last: 'Dec 5 3:00 PM',
    sources: ['Calendar'],
    runs: [['Dec 5 3:00 PM', '1 min']],
  },
];

export const rooms = [
  { id: 'launch', name: 'Launch readiness', members: ['me', 'priya', 'marco', 'brief'], unread: 3 },
  { id: 'suppliers', name: 'Supplier follow-ups', members: ['me', 'dana', 'contracts'], unread: 0 },
];

// Thread keys: agent id or `room:<id>`. `from` is 'me', an agent id or a person id.
export const threads = {
  brief: [
    { day: 'Today' },
    { from: 'brief', at: '7:34 AM', text: 'Your inbox and calendar for Wednesday, December 10. Two items need a reply before noon.',
      card: { title: 'Needs you today', rows: [
        ['Thermal vacuum test', 'Ops moved the slot to 1:00 PM. Confirm with the test team.'],
        ['PO 44817 approval', 'Finance is waiting on your sign-off.'],
        ['Design review notes', '3 open actions assigned to you, due Friday.'],
      ] } },
    { from: 'me', at: '7:40 AM', text: 'Draft the reply to Ops and put it in my Outlook drafts.' },
    { from: 'brief', at: '7:41 AM', text: 'Done. The draft is in Outlook, addressed to the Ops scheduling list, confirming 1:00 PM.' },
    { event: 'Run started 9:15 AM, you pressed Run now' },
  ],
  jira: [
    { day: 'Yesterday' },
    { from: 'jira', at: '4:02 PM', text: 'Closed 6 stale tickets in SAT-BUS. Two need your call.',
      card: { title: 'Needs a decision', rows: [
        ['SAT-BUS-212', 'Harness rework: no update since Oct 30, owner left the team.'],
        ['GND-OPS-88', 'Antenna calibration log: marked blocked, blocker resolved.'],
      ] } },
  ],
  teams: [
    { day: 'Monday' },
    { from: 'teams', at: '12:01 PM', text: '#thermal: the chamber is booked through Thursday. #launch-ops: Priya asked who owns the range safety brief.' },
    { event: 'Paused by you, Mon 2:10 PM' },
  ],
  contracts: [
    { day: 'Monday' },
    { from: 'contracts', at: '9:00 AM', error: true, text: 'Couldn\'t open Vendor 7 MSA.pdf. Another program has the file open. Close it and press Run now.' },
  ],
  timesheet: [
    { day: 'December 5' },
    { from: 'timesheet', at: '3:01 PM', text: 'Your timesheet draft is ready: 40 hours across 3 charge codes. It is not submitted.' },
  ],
  'room:launch': [
    { day: 'Yesterday' },
    { from: 'priya', at: '3:12 PM', text: 'Can the morning brief include the range safety update from now on?' },
    { from: 'marco', at: '3:20 PM', text: 'The update lands in the #launch-ops channel around 7 AM, so it should work.' },
    { day: 'Today' },
    { from: 'brief', at: '7:35 AM', text: 'Range safety: no changes since Monday. The next review is Thursday at 10:00 AM.' },
  ],
  'room:suppliers': [
    { day: 'December 5' },
    { from: 'dana', at: '11:04 AM', text: 'Vendor 7 sent the renewed MSA. It is in the Contracts folder.' },
    { from: 'me', at: '11:30 AM', text: 'Thanks, I\'ll check the lead times with Ops.' },
  ],
};

// Activity: agent results, newest first.
export const activity = [
  { id: 'a1', agent: 'brief', day: 'Today', at: '7:34 AM', title: 'Two items need a reply before noon', needsYou: true },
  { id: 'a2', agent: 'brief', day: 'Today', at: '7:41 AM', title: 'Saved a reply to Ops in your drafts' },
  { id: 'a3', agent: 'jira', day: 'Yesterday', at: '4:02 PM', title: 'Closed 6 stale tickets, 2 need your call', needsYou: true },
  { id: 'a4', agent: 'contracts', day: 'Monday', at: '9:00 AM', title: 'Couldn\'t open Vendor 7 MSA.pdf', failed: true },
  { id: 'a5', agent: 'teams', day: 'Monday', at: '12:01 PM', title: 'Digest of 3 channels' },
  { id: 'a6', agent: 'timesheet', day: 'December 5', at: '3:01 PM', title: 'Timesheet draft ready, 40 hours', needsYou: true },
];
