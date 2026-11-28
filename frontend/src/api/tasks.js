async function request(path, data, method = 'POST') {
  const response = await fetch('/api' + path, data === undefined ? undefined : {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('The task request failed. Please try again.');
  return response.json();
}

export const listToday = () => request('/today?' + new URLSearchParams({
  tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
}));
export const createTask = data => request('/tasks', data);
export const updateTask = (id, data) => request('/tasks/' + id, data, 'PATCH');
export const completeTask = (id, memberId) => request('/tasks/' + id + '/complete', { member_id: memberId });
