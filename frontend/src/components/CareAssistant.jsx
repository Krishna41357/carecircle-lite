import React, { useEffect, useRef, useState } from 'react';
import { askAssistant } from '../api/assistant';

const suggestions = [
  ['What’s overdue?', 'Which care tasks are overdue?'],
  ['What’s due today?', 'What is still due today?'],
  ['Who helped today?', 'Which tasks were completed today, and by whom?'],
];

export function CareAssistant() {
  const [draft, setDraft] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [stopped, setStopped] = useState(false);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  async function ask(text) {
    if (!text || request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setQuestion(text);
    setDraft('');
    setBusy(true);
    setStopped(false);
    setAnswer('');
    setError('');
    try {
      await askAssistant(text, chunk => setAnswer(previous => previous + chunk), controller.signal);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function stop() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setStopped(true);
  }

  return (
    <section className="assistant-panel" aria-labelledby="assistant-heading">
      <div className="assistant-heading">
        <span className="assistant-mark" aria-hidden="true">✦</span>
        <div><p>AI care assistant</p><h2 id="assistant-heading">Ask about today</h2></div>
      </div>
      <p className="assistant-description">Get a quick answer from today’s care tasks.</p>
      <div className="assistant-chat">
        {question ? <>
          <p className="assistant-question">{question}</p>
          {answer && <div className="assistant-answer" aria-live={busy ? 'off' : 'polite'}>
            {answer.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, index) => {
              if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
              if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
              return part;
            })}
          </div>}
          {busy && <p className="assistant-status" role="status"><span aria-hidden="true" />{answer ? 'Writing answer…' : 'Checking today’s tasks…'}</p>}
          {stopped && <p className="assistant-status" role="status">Answer stopped.</p>}
          {error && <p role="alert" className="error-message">{error}</p>}
          {(stopped || error) && <button type="button" onClick={() => ask(question)}>Try again</button>}
        </> : <p className="assistant-answer">I can help you see what’s overdue, what’s next, or who completed a task.</p>}
      </div>
      <div className="assistant-suggestions" aria-label="Suggested questions">
        {suggestions.map(([label, prompt]) => <button key={label} type="button" disabled={busy} onClick={() => ask(prompt)}>{label}</button>)}
      </div>
      <form className="assistant-form" onSubmit={event => {
        event.preventDefault();
        ask(draft.trim());
      }}>
        <label className="sr-only" htmlFor="care-question">Ask about your care tasks</label>
        <input id="care-question" placeholder="Ask a question…" value={draft} onChange={event => setDraft(event.target.value)}
          required maxLength={500} />
        {busy
          ? <button type="button" onClick={stop}>Stop</button>
          : <button className="button-primary" disabled={!draft.trim()}>Ask <span aria-hidden="true">↑</span></button>}
      </form>
    </section>
  );
}
