import { useEffect, useMemo, useRef } from 'react';
import { ProjectModel } from '@bryntum/gantt-enterprise';
import { BryntumGantt } from '@bryntum/gantt-react-enterprise';
import { BryntumResourceUtilization } from '@bryntum/scheduler-react-enterprise';
import '@bryntum/gantt-enterprise/gantt.css';
import '@bryntum/gantt-enterprise/svalbard-light.css';

const taskNameColumnWidth = 350;
const resourcesColumnWidth = 120;

const baseColumns = [
  { type: 'name', field: 'name', text: 'Task name', width: taskNameColumnWidth }
];

const resourcesColumn = {
  type: 'resourceassignment',
  text: 'Resources',
  showAvatars: true,
  width: resourcesColumnWidth
};

const inactiveColumn = {
  type: 'inactive',
  text: 'Inactive',
  width: 120
};

// An assignment's share of its task's effort: the task's effort is split across
// all assignments on the task, proportionally to their units (16h with two 100%
// assignees -> 8h each), matching the engine's fixed-effort distribution
function assignmentEffort(assignment) {
  const event = assignment.event;

  if (!event?.effort) return 0;

  const totalUnits = event.assignments.reduce((sum, a) => sum + (a.units ?? 100), 0) || 100;

  return (event.effort * (assignment.units ?? 100)) / totalUnits;
}

const monthAndDayViewPreset = {
  columnLinesFor: 1,
  timeResolution: {
    unit: 'day',
    increment: 1
  },
  headers: [
    {
      unit: 'month',
      align: 'middle',
      renderer: (startDate) =>
        startDate.toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric'
        })
    },
    {
      unit: 'day',
      renderer: (startDate) => String(startDate.getDate())
    }
  ]
};

export function GanttChart({ scenario }) {
  const { ganttProps = {}, showResourceUtilization, showInactiveColumn } = scenario;
  const project = useMemo(() => new ProjectModel(scenario.createProject()), [scenario]);
  const ganttRef = useRef(null);
  const utilizationRef = useRef(null);

  const extraColumns = [
    ...(showResourceUtilization ? [resourcesColumn] : []),
    ...(showInactiveColumn ? [inactiveColumn] : [])
  ];
  const columns = scenario.columns ?? [...baseColumns, ...extraColumns];
  const lockedWidth = taskNameColumnWidth + extraColumns.reduce((sum, column) => sum + column.width, 0);

  // Partner the utilization view with the Gantt so their time axes stay in sync
  useEffect(() => {
    if (showResourceUtilization && ganttRef.current && utilizationRef.current) {
      utilizationRef.current.instance.addPartner(ganttRef.current.instance);
    }
  }, [showResourceUtilization, project]);

  return (
    <div id="container">
      <div id="gantt-pane">
        <BryntumGantt
          ref={ganttRef}
          key={scenario.id}
          rowHeight={35}
          tickSize={45}
          barMargin={8}
          columns={columns}
          viewPreset={monthAndDayViewPreset}
          subGridConfigs={{ locked: { width: lockedWidth } }}
          project={project}
          {...ganttProps}
        />
      </div>
      {showResourceUtilization && (
        <div id="resource-load-pane">
          <span id="resource-load-label">Resource utilization</span>
          <BryntumResourceUtilization
            ref={utilizationRef}
            key={`${scenario.id}-utilization`}
            project={project}
            rowHeight={35}
            showBarTip
            subGridConfigs={{ locked: { width: lockedWidth } }}
            columns={[
              { type: 'tree', field: 'name', text: 'Resource / Task', width: lockedWidth - 80 },
              {
                text: 'Hours',
                width: 80,
                align: 'right',
                // Utilization rows wrap a resource (parent row) or an assignment (child row)
                renderer({ record }) {
                  const { origin } = record;
                  let value = 0;

                  if (origin?.isResourceModel) {
                    value = origin.assignments.reduce((sum, a) => sum + assignmentEffort(a), 0);
                  }
                  else if (origin?.isAssignmentModel) {
                    value = assignmentEffort(origin);
                  }

                  return value ? Math.round(value * 10) / 10 : '';
                }
              }
            ]}
          />
        </div>
      )}
    </div>
  );
}
