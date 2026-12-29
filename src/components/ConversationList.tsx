import {useDeferredValue, useMemo, useState} from 'react';
import {ME, people} from '../data/people';
import {getTitle, searchConversations, sortConversations} from '../state/messenger';
import {formatShort} from '../time';
import type {Conversation} from '../types';
import {Avatar} from './Avatar';
import {Icon} from './Icon';

interface Props {
    conversations: Conversation[];
    activeId: string;
    onOpen: (id: string) => void;
}

export function ConversationList({conversations, activeId, onOpen}: Props) {
    const [term, setTerm] = useState('');
    const deferredTerm = useDeferredValue(term);
    const shown = useMemo(() => sortConversations(searchConversations(conversations, deferredTerm)), [conversations, deferredTerm]);
    return (
        <nav className="conversations" aria-label="Conversations">
            <header>
                <h1>Messenger</h1>
            </header>
            <label className="search">
                <Icon name="search" size={16} />
                <input type="search" placeholder="Search Messenger" aria-label="Search Messenger" value={term} onChange={(e) => setTerm(e.target.value)} />
            </label>
            <ul>
                {shown.map((conversation) => (
                    <li key={conversation.id}>
                        <ConversationItem conversation={conversation} isActive={conversation.id === activeId} onOpen={onOpen} />
                    </li>
                ))}
            </ul>
            {shown.length === 0 && <p className="empty">No conversation matches "{deferredTerm}".</p>}
        </nav>
    );
}

function ConversationItem({conversation, isActive, onOpen}: {conversation: Conversation; isActive: boolean; onOpen: (id: string) => void}) {
    const {id, memberIds, messages, unread, isMuted, typingId} = conversation;
    const last = messages.at(-1);
    return (
        <button type="button" className={unread > 0 ? 'conversation unread' : 'conversation'} aria-current={isActive || undefined} onClick={() => onOpen(id)}>
            <Avatar memberIds={memberIds} size={50} showsPresence />
            <span className="summary">
                <span className="line">
                    <strong>{getTitle(conversation)}</strong>
                    {last && <time dateTime={new Date(last.time).toISOString()}>{formatShort(last.time)}</time>}
                </span>
                <span className="line">
                    <span className="snippet">{typingId ? 'Typing...' : last && `${getPrefix(last.authorId, memberIds)}${last.text}`}</span>
                    {isMuted && <Icon name="muted" size={14} />}
                    {unread > 0 && <span className="count" aria-label={`${unread} unread`}>{unread}</span>}
                </span>
            </span>
        </button>
    );
}

function getPrefix(authorId: string, memberIds: string[]): string {
    if (authorId === ME) {
        return 'You: ';
    }
    return memberIds.length > 1 ? `${people[authorId]!.name.split(' ')[0]}: ` : '';
}
