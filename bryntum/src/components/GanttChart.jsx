import { useMemo } from 'react';
import { ProjectModel } from '@bryntum/gantt';
import { BryntumGantt } from '@bryntum/gantt-react';
import '@bryntum/gantt/gantt.css';
import '@bryntum/gantt/svalbard-light.css';

const taskNameColumnWidth = 350;

const baseColumns = [
  { type: 'name', field: 'name', text: 'Task name', width: taskNameColumnWidth }
];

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
  const { columns = baseColumns, ganttProps = {} } = scenario;
  const project = useMemo(() => new ProjectModel(scenario.createProject()), [scenario]);

  return (
    <div id="container">
      <BryntumGantt
        key={scenario.id}
        rowHeight={35}
        tickSize={45}
        barMargin={8}
        columns={columns}
        viewPreset={monthAndDayViewPreset}
        subGridConfigs={{ locked: { width: taskNameColumnWidth } }}
        project={project}
        {...ganttProps}
      />
    </div>
  );
}
