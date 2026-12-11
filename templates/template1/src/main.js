import { html } from 'htm/preact';
import { render } from 'preact';
import { useEffect } from 'preact/hooks';
import { Sidebar } from './components/Sidebar.js';
import { Chat } from './components/Chat.js';
import { Activity } from './components/Activity.js';
import { DetailPanel } from './components/DetailPanel.js';
import { AgentSettings } from './components/AgentSettings.js';
import { view, panelOpen, editing, creating } from './state.js';

function App() {
  useEffect(() => {
    // Esc closes the details panel; an open dialog handles its own Esc first.
    const onKey = (e) => { if (e.key === 'Escape' && !editing.value && !creating.value && panelOpen.value && !e.defaultPrevented) panelOpen.value = false; };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const activity = view.value === 'activity';
  return html`<div class=${`app ${panelOpen.value && !activity ? 'has-panel' : ''}`}>
    <${Sidebar} />
    ${activity ? html`<${Activity} />` : html`<${Chat} />`}
    ${!activity && html`<${DetailPanel} />`}
    <${AgentSettings} />
  </div>`;
}

render(html`<${App} />`, document.getElementById('app'));
