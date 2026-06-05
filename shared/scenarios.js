export const dependencyTypes = {
    SS : 'SS',
    SF : 'SF',
    FS : 'FS',
    FF : 'FF'
};

export const projectStart = '2026-08-03T09:00';

const projectShellTasks = [
    { id : 1000, name : 'Client platform rollout', parent : 0, type : 'summary', open : true },
    { id : 1010, name : 'Scheduling comparison slice', parent : 1000, type : 'summary', open : true },
    { id : 1020, name : 'Discovery and planning', parent : 1000, type : 'summary', open : true },
    { id : 1030, name : 'Delivery readiness', parent : 1000, type : 'summary', open : true }
];

const supportTasks = [
    { id : 1021, name : 'Business case approval', parent : 1020, start : '2026-08-03T09:00', duration : 1, keepStart : true },
    { id : 1022, name : 'Requirements workshop', parent : 1020, start : '2026-08-04T09:00', duration : 2, keepStart : true },
    { id : 1031, name : 'QA environment setup', parent : 1030, start : '2026-08-06T09:00', duration : 1, keepStart : true },
    { id : 1032, name : 'Test data preparation', parent : 1030, start : '2026-08-07T09:00', duration : 1, keepStart : true },
    { id : 1023, name : 'Architecture review', parent : 1020, start : '2026-08-06T09:00', duration : 1, keepStart : true },
    { id : 1024, name : 'Vendor procurement', parent : 1020, start : '2026-08-07T09:00', duration : 3, keepStart : true },
    { id : 1033, name : 'Release checklist', parent : 1030, start : '2026-08-13T09:00', duration : 1, keepStart : true },
    { id : 1034, name : 'Stakeholder sign-off', parent : 1030, start : '2026-08-14T09:00', duration : 1, keepStart : true },
    { id : 1035, name : 'Rollout rehearsal', parent : 1030, start : '2026-08-17T09:00', duration : 2, keepStart : true }
];

const supportLinks = [
    { id : 9001, from : 1021, to : 1022, type : dependencyTypes.FS },
    { id : 9002, from : 1022, to : 1023, type : dependencyTypes.FS },
    { id : 9003, from : 1023, to : 1024, type : dependencyTypes.FS },
    { id : 9004, from : 1031, to : 1032, type : dependencyTypes.SS },
    { id : 9005, from : 1032, to : 1033, type : dependencyTypes.FS },
    { id : 9006, from : 1033, to : 1034, type : dependencyTypes.FS },
    { id : 9007, from : 1034, to : 1035, type : dependencyTypes.FS }
];

function withProjectShell(scenario) {
    const comparisonTasks = scenario.tasks.map((task) => ({
        ...task,
        parent : task.parent ?? 1010
    }));
    const supportTaskCount = Math.max(0, 15 - projectShellTasks.length - comparisonTasks.length);
    const selectedSupportTasks = supportTasks.slice(0, supportTaskCount);
    const allTasks = [...projectShellTasks, ...comparisonTasks, ...selectedSupportTasks];

    const parentIds = new Set(allTasks.filter((t) => t.parent != null).map((t) => t.parent));
    const filteredTasks = allTasks.filter((t) => t.type !== 'summary' || parentIds.has(t.id));

    const taskIds = new Set(filteredTasks.map((task) => task.id));
    const selectedSupportLinks = supportLinks.filter((link) => taskIds.has(link.from) && taskIds.has(link.to));

    return {
        ...scenario,
        tasks : filteredTasks,
        links : [...scenario.links, ...selectedSupportLinks]
    };
}

const rawComparisonScenarios = [
    {
        id   : 'ss',
        name : 'SS (Start-to-Start) dependency',
        description :
      'Same SS link. Move Design later; Bryntum moves Build start with it. SVAR draws s2s, but auto scheduling only propagates e2s links.',
        tasks : [
            { id : 1, name : 'Design kickoff', start : '2026-08-03T09:00', duration : 2 },
            { id : 2, name : 'Build prototype', start : '2026-08-03T09:00', duration : 3 },
            { id : 3, name : 'Prototype review', start : '2026-08-06T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 1, to : 2, type : dependencyTypes.SS },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS }
        ],
        manualSteps : ['Drag "Design kickoff" three working days later. Watch whether "Build prototype" starts with it.']
    },
    {
        id   : 'ff',
        name : 'FF (Finish-to-Finish) dependency',
        description :
      'Same FF link. Extend Backend build; Bryntum keeps Test report finishing with it. SVAR draws e2e, but does not auto-propagate it.',
        tasks : [
            { id : 1, name : 'Backend build', start : '2026-08-03T09:00', duration : 4 },
            { id : 2, name : 'Test report', start : '2026-08-04T09:00', duration : 3 },
            { id : 3, name : 'Release notes', start : '2026-08-07T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 1, to : 2, type : dependencyTypes.FF },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS }
        ],
        manualSteps : ['Drag the right edge of "Backend build" so it ends one working day later. Watch whether "Test report" keeps the same finish date.']
    },
    {
        id   : 'sf',
        name : 'SF (Start-to-Finish) dependency',
        description :
      'Same SF link. Move New system live later; Bryntum keeps Old system support ending when it starts. SVAR draws s2e, but does not auto-propagate it.',
        tasks : [
            { id : 1, name : 'Old system support', start : '2026-08-03T09:00', duration : 5 },
            { id : 2, name : 'New system live', start : '2026-08-10T09:00', duration : 1 },
            { id : 3, name : 'Close legacy tickets', start : '2026-08-11T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 2, to : 1, type : dependencyTypes.SF },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS }
        ],
        manualSteps : ['Drag "New system live" one working day later. Watch whether "Old system support" shifts so it still finishes at "New system live" start']
    },
    {
        id   : 'fs-lag',
        name : 'FS with lag',
        description :
      'Both Bryntum Gantt and SVAR Gantt have lag support.',
        tasks : [
            { id : 1, name : 'API foundation', start : '2026-08-05T09:00', duration : 2 },
            { id : 2, name : 'Security review', start : '2026-08-03T09:00', duration : 5 },
            { id : 3, name : 'Integration', start : '2026-08-12T09:00', duration : 2 },
            { id : 4, name : 'Demo build', start : '2026-08-14T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 1, to : 3, type : dependencyTypes.FS, lag : 3 },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS },
            { id : 3, from : 3, to : 4, type : dependencyTypes.FS }
        ],
        manualSteps : ['Drag "API foundation" two working days earlier. Watch whether "Integration" moves earlier to preserve the 3 day lag.']
    },
    {
        id   : 'must-start-on',
        name : 'must-start-on constraint',
        description :
      'Same fixed review date. Extend Content package past the review date. Bryntum reports the constraint conflict; SVAR has no constraint field, so the review moves.',
        tasks : [
            { id : 1, name : 'Content package', start : '2026-08-03T09:00', duration : 3 },
            {
                id             : 2,
                name           : 'Board review',
                start          : '2026-08-12T09:00',
                duration       : 1,
                constraintType : 'muststarton',
                constraintDate : '2026-08-12T09:00'
            },
            { id : 3, name : 'Publish decision', start : '2026-08-13T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 1, to : 2, type : dependencyTypes.FS },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS }
        ],
        manualSteps : ['Drag the right edge of "Content package" until it lasts eight working days. Watch whether "Board review" stays pinned to Aug 12 or moves.']
    },
    {
        id   : 'snet',
        name : 'start-no-earlier-than constraint',
        description :
      'Same early task date plus SNET floor. Bryntum pushes Site work to Aug 12. SVAR has no SNET field, so it keeps the earlier start.',
        tasks : [
            { id : 1, name : 'Permit application', start : '2026-08-03T09:00', duration : 2 },
            {
                id             : 2,
                name           : 'Site work',
                start          : '2026-08-06T09:00',
                duration       : 3,
                constraintType : 'startnoearlierthan',
                constraintDate : '2026-08-12T09:00'
            },
            { id : 3, name : 'Inspection', start : '2026-08-17T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 1, to : 2, type : dependencyTypes.FS },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS }
        ],
        manualSteps : ['No edit needed. Record the initial schedule and compare where "Site work" starts.']
    },
    {
        id   : 'weekend-calendar',
        name : 'Working-time calendar (weekend skipping)',
        description :
      'Same Friday 16:00 two-working-day task on a Mon-Fri calendar. Both products should skip the weekend.',
        calendar   : 'business',
        projectEnd : '2026-08-12T17:00',
        tasks      : [
            { id : 1, name : 'Weekend-spanning task', start : '2026-08-07T16:00', duration : 2 },
            { id : 2, name : 'Follow-up', start : '2026-08-11T16:00', duration : 1 }
        ],
        links       : [{ id : 1, from : 1, to : 2, type : dependencyTypes.FS }],
        manualSteps : ['No edit needed. Does the "Weekend-spanning task" have a 2 day duration.']
    },
    {
        id   : 'resource-calendar',
        name : 'Resource calendar (Wednesday off)',
        description :
      'Backend feature assigned to Alex (Wednesdays off), Integrate feature to Sam. Bryntum intersects the project calendar with Alex\'s; SVAR\'s resource calendars only shade the load view, so the task bar ignores them.',
        calendar : 'business',
        tasks    : [
            { id : 1, name : 'Backend feature', start : '2026-08-03T09:00', duration : 3 },
            { id : 2, name : 'Integrate feature', start : '2026-08-06T09:00', duration : 1 }
        ],
        links   : [{ id : 1, from : 1, to : 2, type : dependencyTypes.FS }],
        bryntum : {
            calendars : ['no-wednesdays'],
            resources : [
                { id : 1, name : 'Alex', calendar : 'no-wednesdays' },
                { id : 2, name : 'Sam' }
            ],
            assignments : [
                { id : 1, event : 1, resource : 1, units : 100 },
                { id : 2, event : 2, resource : 2, units : 100 }
            ]
        },
        svar : {
            calendars : [{
                id        : 'wedoff',
                name      : 'Mon-Fri minus Wednesday',
                weekHours : { monday : 8, tuesday : 8, wednesday : 0, thursday : 8, friday : 8, saturday : 0, sunday : 0 }
            }],
            resources : [
                { id : 1, name : 'Alex', calendar : 'wedoff' },
                { id : 2, name : 'Sam' }
            ],
            assignments : [
                { id : 1, task : 1, resource : 1, units : 100 },
                { id : 2, task : 2, resource : 2, units : 100 }
            ]
        },
        manualSteps : ['No edit needed. Check if "Backend feature" skips Wednesday - it ends on the 6th']
    },
    {
        id   : 'backward',
        name : 'Backward scheduling from a deadline',
        description :
      'Same task chain and Aug 28 deadline. Bryntum schedules backward from the deadline. SVAR only supports forward propagation.',
        direction  : 'Backward',
        projectEnd : '2026-08-28T17:00',
        tasks      : [
            { id : 1, name : 'Design', start : '2026-08-03T09:00', duration : 2 },
            { id : 2, name : 'Build', start : '2026-08-05T09:00', duration : 3 },
            { id : 3, name : 'Test', start : '2026-08-10T09:00', duration : 2 },
            { id : 4, name : 'Launch', start : '2026-08-12T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 1, to : 2, type : dependencyTypes.FS },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS },
            { id : 3, from : 3, to : 4, type : dependencyTypes.FS }
        ],
        bryntum     : { omitTaskStarts : true },
        manualSteps : ['No edit needed. Record the initial schedule and compare whether the chain is placed as-late-as-possible from the Aug 28 deadline.']
    },
    {
        id   : 'critical-path',
        name : 'Critical-path',
        description :
      'Both products should highlight the longest dependency chain.',
        criticalPath     : true,
        criticalPathMode : 'flexible',
        projectEnd       : '2026-08-13T17:00',
        tasks            : [
            { id : 1, name : 'Project start', start : '2026-08-03T09:00', duration : 1 },
            { id : 2, name : 'Backend A', start : '2026-08-04T09:00', duration : 4 },
            { id : 3, name : 'Backend B', start : '2026-08-04T09:00', duration : 2 },
            { id : 4, name : 'Frontend A', start : '2026-08-04T09:00', duration : 3 },
            { id : 5, name : 'Integration', start : '2026-08-10T09:00', duration : 2 },
            { id : 6, name : 'Documentation', start : '2026-08-06T09:00', duration : 2 },
            { id : 7, name : 'Release', start : '2026-08-12T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 1, to : 2, type : dependencyTypes.FS },
            { id : 2, from : 1, to : 3, type : dependencyTypes.FS },
            { id : 3, from : 1, to : 4, type : dependencyTypes.FS },
            { id : 4, from : 2, to : 5, type : dependencyTypes.FS },
            { id : 5, from : 4, to : 5, type : dependencyTypes.FS },
            { id : 6, from : 3, to : 6, type : dependencyTypes.FS },
            { id : 7, from : 5, to : 7, type : dependencyTypes.FS },
            { id : 8, from : 6, to : 7, type : dependencyTypes.FS }
        ],
        manualSteps : ['No edit needed. Record the highlighted critical path']
    },
    {
        id   : 'conflict',
        name : 'Scheduling-conflict handling',
        description :
      'Same valid chain. Add a reverse dependency that creates a cycle. Bryntum opens cycle resolution; SVAR removes invalid links silently.',
        tasks : [
            { id : 1, name : 'Configure ports', start : '2026-08-03T09:00', duration : 2 },
            { id : 2, name : 'Run tests', start : '2026-08-05T09:00', duration : 2 },
            { id : 3, name : 'Package build', start : '2026-08-07T09:00', duration : 1 }
        ],
        links : [
            { id : 1, from : 1, to : 2, type : dependencyTypes.FS },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS }
        ],
        manualSteps : ['Create a dependency from "Run tests" back to "Configure ports". Record whether the app shows a conflict dialog or silently removes the invalid link.']
    },
    {
        id   : 'lunch-break',
        name : 'Specific working-hour intervals (lunch break)',
        description :
      'Same 6-hour task starts Monday 11:00. Bryntum skips 13:00-14:00 lunch and ends 18:00. SVAR calendars only store hours-per-day totals.',
        calendar     : 'lunch',
        view         : 'hour',
        durationUnit : 'hour',
        tasks        : [
            { id : 1, name : 'Lunch-break demo', start : '2026-08-03T11:00', duration : 6, durationUnit : 'hour' },
            { id : 2, name : 'Wrap up', start : '2026-08-03T18:00', duration : 1, durationUnit : 'hour' }
        ],
        links       : [{ id : 1, from : 1, to : 2, type : dependencyTypes.FS }],
        manualSteps : ['No edit needed. Record the initial 6-hour task, "Lunch-break demo", and compare the calculated finish time.']
    },
    {
        id   : 'effort-driven',
        name : 'Effort-driven scheduling',
        description :
      'Same 16h task. Bryntum FixedEffort with one half-day resource is four days; add a second resource and duration shrinks. SVAR has no effort scheduling.',
        tasks : [
            {
                id             : 1,
                name           : 'Fixed-effort implementation',
                start          : '2026-08-03T09:00',
                duration       : 4,
                effort         : 16,
                effortUnit     : 'hour',
                schedulingMode : 'FixedEffort'
            },
            { id : 2, name : 'Validate implementation', start : '2026-08-07T13:00', duration : 1 }
        ],
        links   : [{ id : 1, from : 1, to : 2, type : dependencyTypes.FS }],
        bryntum : {
            calendars : ['half-day'],
            resources : [
                { id : 1, name : 'Alex', calendar : 'half-day' },
                { id : 2, name : 'Sam', calendar : 'half-day' }
            ],
            assignments : [{ id : 1, event : 1, resource : 1, units : 100 }]
        },
        svar : {
            calendars : [{
                id        : 'half-day',
                name      : 'Mon-Fri half days',
                weekHours : { monday : 4, tuesday : 4, wednesday : 4, thursday : 4, friday : 4, saturday : 0, sunday : 0 }
            }],
            resources : [
                { id : 1, name : 'Alex', calendar : 'half-day' },
                { id : 2, name : 'Sam', calendar : 'half-day' }
            ],
            assignments : [{ id : 1, task : 1, resource : 1, units : 100 }]
        },
        manualSteps : ['Open "Fixed-effort implementation" and assign Sam as a second resource. Watch whether the bar shortens.']
    },
    {
        id   : 'inactive-tasks',
        name : 'Inactive tasks',
        description :
      'Same Spec → Build → Review chain. Bryntum makes "Build" inactive: it keeps its bar and dates but stops pushing "Review". SVAR\'s nearest concept, unscheduling, strips "Build"\'s dates and hides its bar.',
        tasks : [
            { id : 1, name : 'Spec', start : '2026-08-03T09:00', duration : 2 },
            { id : 2, name : 'Build', start : '2026-08-05T09:00', duration : 3 },
            {
                id             : 3,
                name           : 'Review',
                start          : '2026-08-10T09:00',
                duration       : 2,
                // Review has an incoming dependency, so autoSetConstraints won't pin
                // it; this floor keeps it at Aug 10 when Build stops driving it.
                constraintType : 'startnoearlierthan',
                constraintDate : '2026-08-10T09:00'
            }
        ],
        links : [
            { id : 1, from : 1, to : 2, type : dependencyTypes.FS },
            { id : 2, from : 2, to : 3, type : dependencyTypes.FS }
        ],
        bryntum     : { inactiveColumn : true },
        svar        : { unscheduledTasks : true },
        manualSteps : ['Bryntum: drag "Build" two working days later - "Review" is pushed. Tick the Inactive checkbox on "Build" - "Review" returns to its Aug 10 floor, and dragging "Build" no longer moves it while "Build" keeps its bar and dates. SVAR: select "Build" and click Unschedule in the editor - "Build" loses its dates and disappears from the chart.']
    }
];

export const comparisonScenarios = rawComparisonScenarios.map(withProjectShell);
