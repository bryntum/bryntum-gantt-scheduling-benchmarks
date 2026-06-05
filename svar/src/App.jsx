import { useState } from 'react';
import { Willow } from '@svar-ui/trial-react-gantt';
import { GanttChart } from './components/GanttChart';
import scenarios from './scenarios';
import './App.css';

function getInitialScenarioId() {
  const id = new URLSearchParams(window.location.search).get('scenario');
  return scenarios.some((scenario) => scenario.id === id) ? id : scenarios[0].id;
}

function App() {
  const [scenarioId, setScenarioId] = useState(getInitialScenarioId);
  const scenario = scenarios.find((s) => s.id === scenarioId);

  function updateUrl(nextScenarioId) {
    const nextParams = new URLSearchParams(window.location.search);
    nextParams.set('scenario', nextScenarioId);
    nextParams.delete('record');

    window.history.replaceState(null, '', `${window.location.pathname}?${nextParams.toString()}`);
  }

  function handleScenarioChange(event) {
    const nextScenarioId = event.target.value;
    setScenarioId(nextScenarioId);
    updateUrl(nextScenarioId);
  }

  return (
    <>
      <div id="header">
        <h1>SVAR Pro Gantt</h1>
        <select value={scenarioId} onChange={handleScenarioChange}>
          {scenarios.map((s, i) => (
            <option key={s.id} value={s.id}>
              {String(i + 1).padStart(2, '0')}. {s.name}
            </option>
          ))}
        </select>
        <span id="description">{scenario.description}</span>
      </div>
      <div id="instructions">
        <strong>Scheduling test</strong>
        <span className="instruction-copy">
          {scenario.manualSteps?.join(' ')}
        </span>
      </div>
      <Willow>
        <GanttChart key={scenario.id} scenario={scenario} />
      </Willow>
    </>
  );
}

export default App;
