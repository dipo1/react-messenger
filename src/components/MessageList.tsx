import {Fragment, useLayoutEffect, useRef, useState} from 'react';
import {ME, people} from '../data/people';
import {getTitle} from '../state/messenger';
import {formatLong} from '../time';
import type {Conversation, Message} from '../types';
import {Avatar} from './Avatar';
import {Icon} from './Icon';

const REACTIONS = ['❤️', '😆', '😮', '😢', '😠', '👍'];
const PAUSE = 20 * 60_000;

interface Props {
    conversation: Conversation;
    onReact: (messageId: string, reaction: string) => void;
    onDelete: (messageId: string) => void;
}

export function MessageList({conversation, onReact, onDelete}: Props) {
    const {id, memberIds, messages, typingId} = conversation;
    const list = useRef<HTMLDivElement>(null);
    const lastOwn = messages.findLast((message) => message.authorId === ME);

    const scrollToEnd = () => {
        list.current!.scrollTop = list.current!.scrollHeight;
    };

    useLayoutEffect(scrollToEnd, [id, messages.length, typingId]);

    return (
        <div className="messages" ref={list} onLoadCapture={scrollToEnd} role="log" aria-label="Messages">
            <Introduction conversation={conversation} />
            {messages.map((message, index) => {
                const previous = messages[index - 1];
                const next = messages[index + 1];
                const isAfterPause = !previous || message.time - previous.time > PAUSE;
                const isFirst = isAfterPause || previous.authorId !== message.authorId;
                const isLast = !next || next.authorId !== message.authorId || next.time - message.time > PAUSE;
                return (
                    <Fragment key={message.id}>
                        {isAfterPause && <time className="pause" dateTime={new Date(message.time).toISOString()}>{formatLong(message.time)}</time>}
                        {isFirst && memberIds.length > 1 && message.authorId !== ME && <p className="author">{people[message.authorId]!.name.split(' ')[0]}</p>}
                        <MessageRow message={message} isFirst={isFirst} isLast={isLast} onReact={onReact} onDelete={onDelete} />
                        {message === lastOwn && index === messages.length - 1 && <MessageStatus message={message} memberIds={memberIds} />}
                    </Fragment>
                );
            })}
            {typingId && (
                <div className="row last">
                    <Avatar memberIds={[typingId]} size={28} />
                    <span className="bubble typing" role="status" aria-label={`${people[typingId]!.name} is typing`}><i /><i /><i /></span>
                </div>
            )}
        </div>
    );
}

/** Who this is, before the first message. */
function Introduction({conversation}: {conversation: Conversation}) {
    const {memberIds} = conversation;
    return (
        <div className="introduction">
            <Avatar memberIds={memberIds} size={60} />
            <div>
                <strong>{getTitle(conversation)}</strong>
                <p>{memberIds.length > 1 ? `You and ${memberIds.length} friends` : 'You are friends'}</p>
                <p className="place">{memberIds.length > 1 ? memberIds.map((id) => people[id]!.name.split(' ')[0]).join(', ') : `Lives in ${people[memberIds[0]!]!.location}`}</p>
            </div>
        </div>
    );
}

function MessageRow({message, isFirst, isLast, onReact, onDelete}: {message: Message; isFirst: boolean; isLast: boolean} & Pick<Props, 'onReact' | 'onDelete'>) {
    const [isPicking, setIsPicking] = useState(false);
    const isOwn = message.authorId === ME;
    const isEmoji = /^\p{Extended_Pictographic}[\p{Extended_Pictographic}\u200d\ufe0f\p{Emoji_Modifier}]{0,8}$/u.test(message.text);
    const classes = ['row', isOwn && 'own', isFirst && 'first', isLast && 'last', message.reaction && 'reacted'].filter(Boolean).join(' ');
    return (
        <div className={classes}>
            {isLast ? <Avatar memberIds={[message.authorId]} size={28} /> : <span className="gap" />}
            <div className={message.image ? 'bubble photo' : isEmoji ? 'bubble emoji' : 'bubble'}>
                {message.image ? <img src={message.image} alt="Photo" /> : message.text}
                <time className="tooltip" dateTime={new Date(message.time).toISOString()}>{formatLong(message.time)}</time>
                {message.reaction && <span className="reaction" aria-label={`Reaction: ${message.reaction}`}>{message.reaction}</span>}
            </div>
            <div className="react" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setIsPicking(false)}>
                <button type="button" aria-label="Delete message" onClick={() => onDelete(message.id)}><Icon name="trash" size={18} /></button>
                <button type="button" aria-label="React" aria-expanded={isPicking} onClick={() => setIsPicking(!isPicking)}><Icon name="smile" size={18} /></button>
                {isPicking && (
                    <div className="picker">
                        {REACTIONS.map((reaction) => (
                            <button key={reaction} type="button" aria-pressed={message.reaction === reaction} onClick={() => {
                                onReact(message.id, reaction);
                                setIsPicking(false);
                            }}>{reaction}</button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function MessageStatus({message, memberIds}: {message: Message; memberIds: string[]}) {
    return (
        <div className="status">
            {message.status === 'seen' ? <><span className="hidden">Seen</span><Avatar memberIds={memberIds.slice(0, 1)} size={14} /></> : <span>{message.status === 'delivered' ? 'Delivered' : 'Sent'}</span>}
        </div>
    );
}
