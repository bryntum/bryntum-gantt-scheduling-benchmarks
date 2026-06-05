// Grid-cell checkbox that toggles a task's unscheduled state, mirroring the
// Inactive column in the Bryntum app. SVAR strips a task's dates when it is
// unscheduled, so the previous dates are remembered here to restore them when
// the task is scheduled again (the docs require date fields on update-task).
// The `api` prop is the Gantt api instance (passed down from GanttChart), not
// the grid-cell api, which does not route gantt actions.
const savedDates = new Map();

export function ScheduleToggleCell({ api, row }) {
  if (row.type === 'summary') return null;

  const scheduled = !row.unscheduled;

  function toggle(event) {
    event.stopPropagation();

    if (!api) return;

    if (event.target.checked) {
      const saved = savedDates.get(row.id) ?? {};
      const start = row.start ?? saved.start ?? new Date(2026, 7, 3, 9);
      const duration = row.duration ?? saved.duration ?? 1;

      api.exec('update-task', { id: row.id, task: { unscheduled: false, start, duration } });
    }
    else {
      savedDates.set(row.id, { start: row.start, duration: row.duration });
      api.exec('update-task', { id: row.id, task: { unscheduled: true } });
    }
  }

  return (
    <input
      type="checkbox"
      checked={scheduled}
      onChange={toggle}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
      title={scheduled ? 'Unschedule this task' : 'Schedule this task'}
    />
  );
}
