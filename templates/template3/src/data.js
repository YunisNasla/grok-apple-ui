// Synthetic demo data. Replace with the agent API.
// Message kinds: text (from 'agent' | 'me'), time, new, checks, approval, connect.
// Text: blank line = new paragraph, lines starting "- " = bullet list, @name = mention.

export const me = { name: 'Sam Rivera', initials: 'SR' };

// The first three pinned agents show as big tiles at the top of the sidebar.
export const agents = [
  { id: 'launch', name: 'Launch Bot', icon: 'planet', tint: 'teal', pinned: true },
  { id: 'data', name: 'Data Bot', icon: 'cubesat', tint: 'violet', pinned: true },
  { id: 'media', name: 'Media Bot', icon: 'sun', tint: 'pink', pinned: true },
  { id: 'design', name: 'Design Bot', icon: 'spark', tint: 'blue' },
  { id: 'copy', name: 'Copy Bot', icon: 'nebula', tint: 'green' },
  { id: 'expense', name: 'Expense Bot', icon: 'meteorite', tint: 'orange' },
];

export const threads = {
  launch: [
    { from: 'agent', text: 'Morning! Heads up on the Kestrel-2 launch. The target window moved to 14:20 UTC this week, but the ops checklist, press kit, and customer brief still say 13:05.' },
    { from: 'me', text: 'oh no, good catch. did range safety confirm 14:20?' },
    { from: 'agent', text: 'Yes, range safety confirmed 14:20 with the backup window at 15:05. I just made the changes and pinged @Priya and @Marco with the updates.' },
    { kind: 'checks', items: [['Ops checklist', 'updated to 14:20 UTC'], ['Press kit', 'refreshed with the new window']] },
    { from: 'agent', text: 'The customer brief was already out for signature, so I asked the program office to hold it.' },
    { kind: 'approval', label: 'Needs your OK', title: 'Customer brief · v3', meta: 'Launch window updated to 14:20 UTC · Program office', state: null },
    { from: 'me', text: 'send it. are we still go for the readiness review?' },
  ],
  data: [
    { from: 'agent', text: 'Hi Sam, I\'m Data Bot. A few things to know:\n- I keep working while you\'re away, on my own schedule.\n- I connect to your data sources, like telemetry archives and test logs, and read them just like you do.' },
    { from: 'agent', text: 'Connect the telemetry archive and I\'ll find something I can take care of for you right away. Nothing gets changed without your approval. Or tell me what you need help with.' },
    { kind: 'connect', name: 'Telemetry archive', desc: 'Let Data Bot read the telemetry archive', note: 'Data Bot always asks before making changes. Disconnect at any time.', connected: false },
    { kind: 'new' },
    { kind: 'time', text: 'Yesterday 8:36 AM' },
    { from: 'agent', text: 'I can also check in each morning on the things you care about most, whether that\'s a test campaign, a ground station pass, or an anomaly you want to follow.\n\nWhere should I start: test data, pass schedules, or something you have in mind?' },
    { kind: 'time', text: 'Yesterday 10:07 AM' },
    { from: 'me', text: 'hey' },
    { from: 'agent', text: 'Hey Sam! What can I help you with today? It could be anything on your plate, from a thermal vac report to a trend you want watched.' },
  ],
  media: [{ from: 'agent', text: 'I drafted three captions for the Kestrel-2 rollout photos. Want to pick one?' }],
  design: [{ from: 'agent', text: 'I reviewed the PRD and left notes on the payload bay diagrams.' }],
  copy: [{ from: 'agent', text: 'I updated all the launch emails with the new window.' }],
  expense: [{ from: 'agent', text: 'I found 7 receipts missing from the range trip report.' }],
};

// Launch Bot is mid-reply when the demo opens, like the mockup.
export const pendingReply = {
  id: 'launch',
  text: 'Yes. The readiness review stays on Thursday at 09:00. I added the new window to the agenda and sent the deck to the review board.',
};
