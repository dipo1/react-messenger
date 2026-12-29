import {people} from '../data/people';
import {formatLastActive} from '../time';

export function getPresence(memberIds: string[]): string {
    const active = memberIds.filter((id) => people[id]!.isActive).length;
    if (memberIds.length > 1) {
        return `${memberIds.length + 1} people, ${active + 1} active`;
    }
    return active > 0 ? 'Active now' : formatLastActive(people[memberIds[0]!]!.lastActive ?? 0);
}
