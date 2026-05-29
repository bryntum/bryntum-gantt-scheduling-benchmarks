import { useState } from 'react';
import { Editor, Gantt } from '@svar-ui/trial-react-gantt';

const taskNameColumnWidth = 350;

const columns = [
  { id: 'text', header: 'Task name', width: taskNameColumnWidth, editor: 'text' }
];

export function GanttChart({ scenario }) {
  const [api, setApi] = useState(null);
  const {
    tasks,
    links = [],
    schedule = { auto: true },
    calendar,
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

  return (
    <div id="container">
      {api && <Editor api={api} />}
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
        criticalPath={criticalPath}
        start={start}
        end={end}
        projectStart={projectStart}
        projectEnd={projectEnd}
        durationUnit={durationUnit}
        lengthUnit={lengthUnit}
        scales={scales}
      />
    </div>
  );
}
