import {people} from '../data/people';

interface Props {
    memberIds: string[];
    size: number;
    showsPresence?: boolean;
}

/** One picture, or two that overlap for a group. */
export function Avatar({memberIds, size, showsPresence = false}: Props) {
    const members = memberIds.slice(0, 2).map((id) => people[id]!);
    const isGroup = members.length > 1;
    const isActive = memberIds.some((id) => people[id]!.isActive);
    return (
        <span className={isGroup ? 'avatar group' : 'avatar'} style={{width: size, height: size}} aria-hidden="true">
            {members.map(({id, name, colors}) => (
                <span key={id} className="picture" style={{background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`, fontSize: size * (isGroup ? 0.26 : 0.38)}}>
                    {name.split(' ').map((word) => word[0]).join('')}
                </span>
            ))}
            {showsPresence && isActive && <span className="presence" />}
        </span>
    );
}
