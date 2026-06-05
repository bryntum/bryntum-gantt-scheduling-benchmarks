import { useMemo, useState } from 'react';
import { ContextMenu, Editor, Gantt, ResourceLoad } from '@svar-ui/trial-react-gantt';
import { ScheduleToggleCell } from './ScheduleToggleCell';

const taskNameColumnWidth = 350;

const baseColumns = [
  { id: 'text', header: 'Task name', width: taskNameColumnWidth, editor: 'text' }
];

const resourcesColumn = { id: 'resources', header: 'Resources', width: 110 };

export function GanttChart({ scenario }) {
  const [api, setApi] = useState(null);
  const {
    tasks,
    links = [],
    schedule = { auto: true },
    calendar,
    calendars,
    resources,
    assignments,
    unscheduledTasks,
    criticalPath,
    start,
    end,
    projectStart,
    projectEnd,
    durationUnit,
    lengthUnit,
    scales,
    cellWidth = 100
  } = scenario;

  // The schedule-toggle column needs the Gantt api, so it is built per render
  // once init has delivered the api instance
  const columns = useMemo(() => [
    ...baseColumns,
    ...(resources ? [resourcesColumn] : []),
    ...(unscheduledTasks
      ? [{
          id     : 'scheduled',
          header : 'Scheduled',
          width  : 120,
          align  : 'center',
          cell   : (props) => <ScheduleToggleCell {...props} api={api} />
        }]
      : [])
  ], [resources, unscheduledTasks, api]);

  return (
    <div id="container">
      {api && <Editor api={api} />}
      <div id="gantt-pane">
        <ContextMenu api={api}>
          <Gantt
            key={scenario.id}
            init={setApi}
            cellWidth={cellWidth}
            cellHeight={35}
            columns={columns}
            tasks={tasks}
            links={links}
            schedule={schedule}
            calendar={calendar}
            calendars={calendars}
            resources={resources}
            assignments={assignments}
            unscheduledTasks={unscheduledTasks}
            criticalPath={criticalPath}
            start={start}
            end={end}
            projectStart={projectStart}
            projectEnd={projectEnd}
            durationUnit={durationUnit}
            lengthUnit={lengthUnit}
            scales={scales}
          />
        </ContextMenu>
      </div>
      {resources && api && (
        <div id="resource-load-pane">
          <span id="resource-load-label">Resource load</span>
          <ResourceLoad api={api} />
        </div>
      )}
    </div>
  );
}
