import { createCalendar } from '@svar-ui/trial-gantt-store';
import { comparisonScenarios, projectStart } from '../../../shared/scenarios.js';

const svarLinkTypes = {
    SS : 's2s',
    SF : 's2e',
    FS : 'e2s',
    FF : 'e2e'
};

// 2.7: the Calendar class is no longer exported from the store package. The
// Gantt calendar prop now takes a plain config object; createCalendar() builds
// the same Calendar instance for working-time date math (addWorkingDays etc.).
const businessCalendarConfig = {
    weekHours : {
        monday    : 8,
        tuesday   : 8,
        wednesday : 8,
        thursday  : 8,
        friday    : 8,
        saturday  : 0,
        sunday    : 0
    }
};

// SVAR cannot express 09:00-13:00 / 14:00-18:00 intervals. This intentionally
// keeps the same 8h/day total without the lunch-break structure.
const lunchTotalHoursCalendarConfig = {
    weekHours : {
        monday    : 8,
        tuesday   : 8,
        wednesday : 8,
        thursday  : 8,
        friday    : 8,
        saturday  : 0,
        sunday    : 0
    }
};

const businessCalendar = createCalendar(businessCalendarConfig);
const lunchTotalHoursCalendar = createCalendar(lunchTotalHoursCalendarConfig);

const dayScales = [
    { unit : 'month', step : 1, format : '%F %Y' },
    { unit : 'day', step : 1, format : '%j' }
];

const hourScales = [
    { unit : 'day', step : 1, format : '%D %j' },
    { unit : 'hour', step : 1, format : '%H:%i' }
];

function toDate(value) {
    return value ? new Date(value) : undefined;
}

function toSvarTask(task, calendar, scenarioDurationUnit) {
    const start = toDate(task.start);
    const unit = task.durationUnit || scenarioDurationUnit || 'day';
    let end;

    if (start && task.duration != null && task.type !== 'summary') {
        if (unit === 'hour') {
            // SVAR's calendar only stores hours-per-day totals, with no intra-day
            // working window, so addWorkingHours floors hour-scale ends to midnight
            // in this build (end lands before start -> broken bar). SVAR also can't
            // model the lunch break, so the honest result is a continuous wall-clock
            // span: 11:00 + 6h = 17:00, one hour before Bryntum's 18:00 (which skips
            // the 13:00-14:00 lunch).
            end = new Date(start.getTime() + task.duration * 3600 * 1000);
        }
        else {
            end = calendar.addWorkingDays(start, task.duration) ?? undefined;
        }
    }

    const converted = {
        ...task,
        id       : task.id,
        text     : task.name,
        start,
        end,
        progress : task.progress ?? 0,
        type     : task.type || 'task'
    };

    delete converted.name;
    delete converted.keepStart;

    return converted;
}

function toSvarLink(link) {
    return {
        id     : link.id,
        source : link.from,
        target : link.to,
        type   : svarLinkTypes[link.type],
        ...(link.lag ? { lag : link.lag } : {})
    };
}

function toSvarScenario(logicalScenario) {
    const isHourView = logicalScenario.view === 'hour';
    const isLunch = logicalScenario.calendar === 'lunch';
    // Calendar instance for date math; plain config for the Gantt calendar prop (2.7 contract)
    const calendar = isLunch ? lunchTotalHoursCalendar : businessCalendar;
    const calendarConfig = isLunch ? lunchTotalHoursCalendarConfig : businessCalendarConfig;

    return {
        id           : logicalScenario.id,
        name         : logicalScenario.name,
        description  : logicalScenario.description,
        manualSteps  : logicalScenario.manualSteps,
        tasks        : logicalScenario.tasks.map(t => toSvarTask(t, calendar, logicalScenario.durationUnit)),
        links        : logicalScenario.links.map(toSvarLink),
        schedule     : { type : 'forward', auto : true },
        // Hour-view scenario: SVAR's working-time engine is day-granular in this
        // build (addWorkingHours snaps to midnight), so handing the Gantt a calendar
        // collapses the hour-scale bar and blocks dragging. Without a calendar the
        // scheduler does plain wall-clock hour math (11:00 + 6h = 17:00), which is
        // the same honest result: one hour before Bryntum's lunch-aware 18:00.
        calendar     : isHourView ? undefined : calendarConfig,
        criticalPath : logicalScenario.criticalPath ? { type : logicalScenario.criticalPathMode || 'strict' } : undefined,
        start        : toDate(projectStart),
        end          : toDate(logicalScenario.projectEnd || '2026-08-28T17:00'),
        projectStart : toDate(projectStart),
        projectEnd   : toDate(logicalScenario.projectEnd),
        durationUnit : logicalScenario.durationUnit || 'day',
        lengthUnit   : isHourView ? 'hour' : 'day',
        scales       : isHourView ? hourScales : dayScales,
        cellWidth    : logicalScenario.cellWidth || 100,
        // Resource-calendar scenario: SVAR resources/assignments + named calendar
        // registry so the resource-load view can show the day off the scheduler ignores
        resources    : logicalScenario.svar?.resources,
        assignments  : logicalScenario.svar?.assignments,
        calendars    : logicalScenario.svar?.calendars,
        // Inactive-tasks scenario: SVAR's nearest concept is unscheduled tasks;
        // enabling this adds the Schedule/Unschedule toggle to the editor
        unscheduledTasks : logicalScenario.svar?.unscheduledTasks
    };
}

export default comparisonScenarios.map(toSvarScenario);
