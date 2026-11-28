import React, { useEffect, useRef, useState } from 'react';
import { askAssistant } from '../api/assistant';

export function CareAssistant() {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    const question = new FormData(event.currentTarget).get('question').trim();
    if (!question || request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setAnswer('');
    setError('');
    try {
      await askAssistant(question, chunk => setAnswer(previous => previous + chunk), controller.signal);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <section aria-labelledby="assistant-heading">
      <h2 id="assistant-heading">Ask about today</h2>
      <form className="assistant-form" onSubmit={submit}>
        <label>
          Ask about your care tasks
          <input name="question" placeholder="What is overdue?" required maxLength={500} />
        </label>
        <button disabled={busy}>{busy ? 'Answering…' : 'Ask'}</button>
      </form>
      {answer && <p className="assistant-answer" aria-live={busy ? 'off' : 'polite'}>{answer}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
