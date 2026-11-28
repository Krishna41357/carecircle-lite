async function request(path, data) {
  const response = await fetch('/api' + path, data === undefined ? undefined : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('The task request failed. Please try again.');
  return response.json();
}

export const listTasks = () => request('/tasks');
export const createTask = data => request('/tasks', data);
export const completeTask = (id, memberId) => request('/tasks/' + id + '/complete', { member_id: memberId });
