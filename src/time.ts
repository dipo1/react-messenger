const DAY = 86_400_000;

const clock = new Intl.DateTimeFormat(undefined, {hour: 'numeric', minute: '2-digit'});
const weekday = new Intl.DateTimeFormat(undefined, {weekday: 'short'});
const date = new Intl.DateTimeFormat(undefined, {day: 'numeric', month: 'short'});

function startOfDay(time: number): number {
    return new Date(time).setHours(0, 0, 0, 0);
}

/** For the list: a time today, a weekday this week, or else a date. */
export function formatShort(time: number, now = Date.now()): string {
    if (time >= startOfDay(now)) {
        return clock.format(time);
    }
    return now - time < 6 * DAY ? weekday.format(time) : date.format(time);
}

/** For the line between messages. */
export function formatLong(time: number, now = Date.now()): string {
    return time >= startOfDay(now) ? clock.format(time) : `${formatShort(time, now)} ${clock.format(time)}`;
}

export function formatLastActive(minutes: number): string {
    if (minutes < 60) {
        return `Active ${minutes}m ago`;
    }
    return minutes < 1440 ? `Active ${Math.floor(minutes / 60)}h ago` : `Active ${Math.floor(minutes / 1440)}d ago`;
}
