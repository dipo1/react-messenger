import {useState} from 'react';
import {ME, people} from '../data/people';
import {normalize} from '../state/messenger';
import {Avatar} from './Avatar';
import {Icon} from './Icon';

interface Props {
    onChoose: (memberIds: string[]) => void;
    onClose: () => void;
}

/** Takes the place of the conversation's name while a new one is addressed. */
export function Recipients({onChoose, onClose}: Props) {
    const [chosenIds, setChosenIds] = useState<string[]>([]);
    const [term, setTerm] = useState('');
    const found = Object.values(people).filter(({id, name}) => id !== ME && !chosenIds.includes(id) && normalize(name).includes(normalize(term)));

    const add = (id: string) => {
        setChosenIds([...chosenIds, id]);
        setTerm('');
    };

    return (
        <form className="recipients" aria-label="New conversation" onKeyDown={(e) => e.key === 'Escape' && onClose()} onSubmit={(e) => {
            e.preventDefault();
            if (term.trim() !== '' && found[0]) {
                add(found[0].id);
            } else if (chosenIds.length > 0) {
                onChoose(chosenIds);
            }
        }}>
            <label htmlFor="recipient">To:</label>
            {chosenIds.map((id) => <button key={id} type="button" className="chosen" aria-label={`Remove ${people[id]!.name}`} onClick={() => setChosenIds(chosenIds.filter((other) => other !== id))}>{people[id]!.name} x</button>)}
            <input id="recipient" type="text" autoComplete="off" autoFocus placeholder="Type the name of a person" value={term} onChange={(e) => setTerm(e.target.value)} />
            {chosenIds.length > 0 && <button type="submit" className="start">Start</button>}
            <button type="button" aria-label="Close" onClick={onClose}><Icon name="close" size={30} /></button>
            <ul>
                {found.map(({id, name}) => <li key={id}><button type="button" onClick={() => add(id)}><Avatar memberIds={[id]} size={32} showsPresence /> {name}</button></li>)}
                {found.length === 0 && <li className="empty">Nobody else by that name.</li>}
            </ul>
        </form>
    );
}
