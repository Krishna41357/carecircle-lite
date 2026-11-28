export async function askAssistant(question, onDelta, signal) {
  const response = await fetch('/api/assistant/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({
      question,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }),
    signal,
  });
  if (!response.ok || !response.body) throw new Error('Could not start the assistant.');

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw new Error('The answer was interrupted. Please try again.');
      buffer += value;
      const frames = buffer.split('\n\n');
      buffer = frames.pop();
      for (const frame of frames) {
        const [event, data] = frame.split('\n');
        if (event === 'event: done') return;
        if (event === 'event: delta' && data?.startsWith('data: ')) {
          onDelta(JSON.parse(data.slice(6)));
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
