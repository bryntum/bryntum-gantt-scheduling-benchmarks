import { comparisonScenarios, projectStart } from '../../../shared/scenarios.js';

const bryntumDependencyTypes = {
    SS : 0,
    SF : 1,
    FS : 2,
    FF : 3
};

const businessCalendar = {
    id        : 'business',
    name      : 'Mon-Fri 09:00-17:00',
    intervals : [
        {
            recurrentStartDate : 'on Sat at 0:00',
            recurrentEndDate   : 'on Mon at 0:00',
            isWorking          : false
        },
        {
            recurrentStartDate : 'every weekday at 17:00',
            recurrentEndDate   : 'every weekday at 09:00',
            isWorking          : false
        }
    ]
};

const lunchCalendar = {
    id        : 'business-lunch',
    name      : 'Mon-Fri 09:00-18:00 with lunch',
    intervals : [
        {
            recurrentStartDate : 'on Sat at 0:00',
            recurrentEndDate   : 'on Mon at 0:00',
            isWorking          : false
        },
        {
            recurrentStartDate : 'every weekday at 13:00',
            recurrentEndDate   : 'every weekday at 14:00',
            isWorking          : false
        },
        {
            recurrentStartDate : 'every weekday at 18:00',
            recurrentEndDate   : 'every weekday at 09:00',
            isWorking          : false
        }
    ]
};

const noWednesdayCalendar = {
    id        : 'no-wednesdays',
    parentId  : 'business',
    name      : 'Mon-Fri minus Wednesday',
    intervals : [
        {
            recurrentStartDate : 'on Wed at 0:00',
            recurrentEndDate   : 'on Thu at 0:00',
            isWorking          : false
        }
    ]
};

const halfDayCalendar = {
    id        : 'half-day',
    parentId  : 'business',
    name      : 'Mon-Fri 09:00-13:00',
    intervals : [
        {
            recurrentStartDate : 'every weekday at 13:00',
            recurrentEndDate   : 'every weekday at 09:00',
            isWorking          : false
        }
    ]
};

function calendarsFor(logicalScenario) {
    const calendars = [businessCalendar];

    if (logicalScenario.calendar === 'lunch') {
        calendars.push(lunchCalendar);
    }

    if (logicalScenario.bryntum?.calendars?.includes('no-wednesdays')) {
        calendars.push(noWednesdayCalendar);
    }

    if (logicalScenario.bryntum?.calendars?.includes('half-day')) {
        calendars.push(halfDayCalendar);
    }

    return calendars;
}

function toBryntumTask(task, logicalScenario) {
    const converted = {
        id           : task.id,
        name         : task.name,
        duration     : task.duration,
        durationUnit : task.durationUnit || logicalScenario.durationUnit || 'day'
    };

    if (task.start && (!logicalScenario.bryntum?.omitTaskStarts || task.keepStart)) {
        converted.startDate = task.start;
    }

    if (task.open !== undefined) {
        converted.expanded = task.open;
    }

    for (const field of ['constraintType', 'constraintDate', 'effort', 'effortUnit', 'schedulingMode']) {
        if (task[field] !== undefined) {
            converted[field] = task[field];
        }
    }

    return converted;
}

function toBryntumTaskTree(tasks, logicalScenario) {
    const byId = new Map(tasks.map((task) => [task.id, toBryntumTask(task, logicalScenario)]));
    const roots = [];

    for (const task of tasks) {
        const converted = byId.get(task.id);
        const parent = byId.get(task.parent);

        if (parent) {
            parent.children ||= [];
            parent.children.push(converted);
        }
        else {
            roots.push(converted);
        }
    }

    return roots;
}

function toBryntumDependency(link) {
    return {
        id       : link.id,
        fromTask : link.from,
        toTask   : link.to,
        type     : bryntumDependencyTypes[link.type],
        ...(link.lag ? { lag : link.lag, lagUnit : 'day' } : {})
    };
}

function toBryntumScenario(logicalScenario) {
    const isBackward = logicalScenario.direction === 'Backward';
    const calendar = logicalScenario.calendar === 'lunch' ? 'business-lunch' : 'business';

    return {
        id          : logicalScenario.id,
        name        : logicalScenario.name,
        description : logicalScenario.description,
        manualSteps : logicalScenario.manualSteps,
        view        : logicalScenario.view,
        // Resource scenarios show the resources column + utilization view below
        showResourceUtilization : Boolean(logicalScenario.bryntum?.resources?.length),
        // Inactive-tasks scenario shows the Inactive checkbox column
        showInactiveColumn : Boolean(logicalScenario.bryntum?.inactiveColumn),
        ganttProps  : {
            ...(logicalScenario.criticalPath
                ? {
                    criticalPathsFeature : {
                        disabled              : false,
                        highlightCriticalRows : true
                    }
                }
                : {}),
            ...(logicalScenario.view === 'hour' ? { viewPreset : 'hourAndDay', tickSize : 55 } : {})
        },
        createProject() {
            return {
                ...(isBackward
                    ? { endDate : logicalScenario.projectEnd, direction : 'Backward' }
                    : { startDate : projectStart }),
                // Keep loaded dates and user drag edits pinned so each scenario tests
                // dependency propagation, not Bryntum's default ASAP rescheduling.
                autoSetConstraints     : true,
                addConstraintOnDateSet : true,
                hoursPerDay  : 8,
                daysPerWeek  : 5,
                calendar,
                calendars    : calendarsFor(logicalScenario),
                tasks        : toBryntumTaskTree(logicalScenario.tasks, logicalScenario),
                dependencies : logicalScenario.links.map(toBryntumDependency),
                resources    : logicalScenario.bryntum?.resources || [],
                assignments  : logicalScenario.bryntum?.assignments || []
            };
        }
    };
}

export default comparisonScenarios.map(toBryntumScenario);
