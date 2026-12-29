import {people} from '../data/people';

interface Props {
    memberIds: string[];
    size: number;
    showsPresence?: boolean;
}

/** One circle, shared by up to three pictures for a group. */
export function Avatar({memberIds, size, showsPresence = false}: Props) {
    const members = memberIds.slice(0, 3).map((id) => people[id]!);
    const isGroup = members.length > 1;
    const isActive = memberIds.some((id) => people[id]!.isActive);
    return (
        <span className={isGroup ? `avatar group of-${members.length}` : 'avatar'} style={{width: size, height: size}} aria-hidden="true">
            <span className="pictures">
                {members.map(({id, name, colors}) => (
                    <span key={id} className="picture" style={{background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`, fontSize: size * (isGroup ? 0.22 : 0.38)}}>
                        {name.split(' ').map((word) => word[0]).join('')}
                    </span>
                ))}
            </span>
            {showsPresence && isActive && <span className="presence" />}
        </span>
    );
}
