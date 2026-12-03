import assert from 'node:assert/strict';
import { comparisonScenarios, dependencyTypes } from '../shared/scenarios.js';
import bryntumScenarios from '../bryntum/src/scenarios/index.js';
import svarScenarios from '../svar/src/scenarios/index.js';

const expectedScenarioIds = [
  'ss',
  'ff',
  'sf',
  'fs-lag',
  'must-start-on',
  'snet',
  'weekend-calendar',
  'resource-calendar',
  'backward',
  'critical-path',
  'conflict',
  'lunch-break',
  'effort-driven',
  'inactive-tasks'
];

const expectedDependencyTypes = new Set(Object.values(dependencyTypes));
const expectedSvarLinkTypes = new Set(['s2s', 's2e', 'e2s', 'e2e']);

function flattenTasks(tasks) {
  return tasks.flatMap((task) => [task, ...(task.children ? flattenTasks(task.children) : [])]);
}

function assertUnique(values, label) {
  assert.equal(new Set(values).size, values.length, `${label} must be unique`);
}

function assertScenarioIds(scenarios, label) {
  assert.deepEqual(
    scenarios.map((scenario) => scenario.id),
    expectedScenarioIds,
    `${label} scenario order must match the article`
  );
}

function assertSharedScenarioShape() {
  assertScenarioIds(comparisonScenarios, 'shared');

  for (const scenario of comparisonScenarios) {
    assert.equal(scenario.tasks.length, 15, `${scenario.id} must render a 15-row plan`);
    assert.ok(scenario.manualSteps?.length, `${scenario.id} must explain the manual recording step`);

    const taskIds = scenario.tasks.map((task) => task.id);
    assertUnique(taskIds, `${scenario.id} task IDs`);

    const taskIdSet = new Set(taskIds);
    const summaryTasks = scenario.tasks.filter((task) => task.type === 'summary');
    const childTasks = scenario.tasks.filter((task) => task.parent && task.parent !== 0);

    assert.ok(summaryTasks.length >= 3, `${scenario.id} must include summary rows`);
    assert.ok(childTasks.length >= 1, `${scenario.id} must include child tasks`);

    for (const task of scenario.tasks) {
      if (task.parent && task.parent !== 0) {
        assert.ok(taskIdSet.has(task.parent), `${scenario.id} task ${task.id} has a missing parent`);
      }
    }

    assertUnique(
      scenario.links.map((link) => link.id),
      `${scenario.id} link IDs`
    );

    for (const link of scenario.links) {
      assert.ok(taskIdSet.has(link.from), `${scenario.id} link ${link.id} has a missing source`);
      assert.ok(taskIdSet.has(link.to), `${scenario.id} link ${link.id} has a missing target`);
      assert.ok(expectedDependencyTypes.has(link.type), `${scenario.id} link ${link.id} has a valid type`);
    }

    if (scenario.id === 'weekend-calendar') {
      assert.notEqual(scenario.view, 'hour', 'weekend calendar must use day-scale time units for recording');
      assert.ok(scenario.projectEnd, 'weekend calendar must keep a compact recording window');
    }
  }
}

function assertBryntumAdapter() {
  assertScenarioIds(bryntumScenarios, 'Bryntum');

  for (const scenario of bryntumScenarios) {
    const project = scenario.createProject();
    const tasks = flattenTasks(project.tasks);

    assert.equal(tasks.length, 15, `${scenario.id} Bryntum task tree must preserve all 15 rows`);
    assert.equal(project.autoSetConstraints, true, `${scenario.id} Bryntum must pin loaded fixture dates`);
    assert.equal(project.addConstraintOnDateSet, true, `${scenario.id} Bryntum must pin user date edits`);
    assert.ok(project.dependencies.length >= 1, `${scenario.id} Bryntum must include dependencies`);

    if (scenario.id === 'critical-path') {
      assert.deepEqual(
        scenario.ganttProps.criticalPathsFeature,
        { disabled: false, highlightCriticalRows: true },
        'Bryntum React critical path visualization must be explicitly enabled'
      );
    }

    if (scenario.id === 'weekend-calendar') {
      assert.equal(scenario.ganttProps.viewPreset, undefined, 'Bryntum weekend calendar must use the default day-scale preset');
    }
  }
}

function assertSvarAdapter() {
  assertScenarioIds(svarScenarios, 'SVAR');

  for (const scenario of svarScenarios) {
    const sharedScenario = comparisonScenarios.find(({ id }) => id === scenario.id);

    assert.equal(scenario.tasks.length, 15, `${scenario.id} SVAR task list must preserve all 15 rows`);
    assert.equal(scenario.links.length, sharedScenario.links.length, `${scenario.id} SVAR must load every shared link`);
    assert.deepEqual(scenario.schedule, { type: 'forward', auto: true }, `${scenario.id} SVAR auto-schedule config`);

    if (scenario.id === 'critical-path') {
      assert.deepEqual(scenario.criticalPath, { type: 'flexible' }, 'SVAR critical path must use documented flexible mode');
      assert.ok(scenario.projectStart instanceof Date, 'SVAR critical path needs projectStart');
      assert.ok(scenario.projectEnd instanceof Date, 'SVAR critical path needs projectEnd');
    }

    const taskIds = new Set(scenario.tasks.map((task) => task.id));

    for (const task of scenario.tasks) {
      assert.ok(task.text, `${scenario.id} SVAR task ${task.id} must expose text`);
      if (task.parent && task.parent !== 0) {
        assert.ok(taskIds.has(task.parent), `${scenario.id} SVAR task ${task.id} has a missing parent`);
      }
    }

    for (const link of scenario.links) {
      assert.ok(taskIds.has(link.source), `${scenario.id} SVAR link ${link.id} has a missing source`);
      assert.ok(taskIds.has(link.target), `${scenario.id} SVAR link ${link.id} has a missing target`);
      assert.ok(expectedSvarLinkTypes.has(link.type), `${scenario.id} SVAR link ${link.id} has a valid type`);
    }

    if (scenario.id === 'sf') {
      assert.ok(
        scenario.links.some((link) => link.type === 's2e' && link.source === 2 && link.target === 1),
        'SVAR SF scenario must load the s2e link between New system live and Old system support'
      );
    }

    if (scenario.id === 'weekend-calendar') {
      assert.equal(scenario.lengthUnit, 'day', 'SVAR weekend calendar must use day-scale time units');
      assert.equal(scenario.scales[scenario.scales.length - 1].unit, 'day', 'SVAR weekend calendar axis must render days');
    }
  }
}

assertSharedScenarioShape();
assertBryntumAdapter();
assertSvarAdapter();

console.log('Verified 14 shared scenarios, Bryntum adapter, and SVAR adapter.');
