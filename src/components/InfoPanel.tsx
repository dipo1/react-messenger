import {useState} from 'react';
import {people} from '../data/people';
import {getTitle} from '../state/messenger';
import type {Conversation} from '../types';
import {Avatar} from './Avatar';
import {Icon} from './Icon';
import {getPresence} from './presence';

const COLORS = {'#0099ff': 'Blue', '#44bec7': 'Teal', '#13cf13': 'Green', '#ffc300': 'Yellow', '#ff7e29': 'Orange', '#fa3c4c': 'Red', '#ff5ca1': 'Pink', '#7646ff': 'Purple'};
const EMOJI = ['👍', '❤️', '😂', '🚀', '⚽', '🎉', '🔥', '🌈'];

interface Props {
    conversation: Conversation;
    onCustomize: (changes: Partial<Pick<Conversation, 'color' | 'emoji' | 'isMuted'>>) => void;
    onDelete: () => void;
    onClose: () => void;
}

export function InfoPanel({conversation, onCustomize, onDelete, onClose}: Props) {
    const [showsOptions, setShowsOptions] = useState(true);
    const {memberIds, color, emoji, isMuted} = conversation;
    return (
        <aside className="info" aria-label="Conversation information">
            <button type="button" className="close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
            <header>
                <Avatar memberIds={memberIds} size={72} />
                <div>
                    <h2>{getTitle(conversation)}</h2>
                    <p>{getPresence(memberIds)}</p>
                </div>
            </header>
            <section>
                <h3><button type="button" aria-expanded={showsOptions} onClick={() => setShowsOptions(!showsOptions)}>Options <Icon name="chevron" size={18} /></button></h3>
                {showsOptions && <>
                    <fieldset>
                        <legend>Color</legend>
                        <div className="choices">
                            {Object.entries(COLORS).map(([value, name]) => (
                                <button key={value} type="button" className="swatch" aria-label={name} aria-pressed={value === color} style={{background: value}} onClick={() => onCustomize({color: value})} />
                            ))}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend>Emoji</legend>
                        <div className="choices">
                            {EMOJI.map((choice) => <button key={choice} type="button" aria-pressed={choice === emoji} onClick={() => onCustomize({emoji: choice})}>{choice}</button>)}
                        </div>
                    </fieldset>
                    <label className="mute"><input type="checkbox" checked={isMuted} onChange={(e) => onCustomize({isMuted: e.target.checked})} /> Mute conversation</label>
                    <button type="button" className="delete" onClick={onDelete}><Icon name="trash" /> Delete conversation</button>
                </>}
            </section>
            {memberIds.length > 1 && (
                <section>
                    <h3>People</h3>
                    <ul>
                        {memberIds.map((id) => <li key={id}><Avatar memberIds={[id]} size={32} showsPresence /> {people[id]!.name}</li>)}
                    </ul>
                </section>
            )}
        </aside>
    );
}
