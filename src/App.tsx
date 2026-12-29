import {type CSSProperties, useState} from 'react';
import {Avatar} from './components/Avatar';
import {Composer} from './components/Composer';
import {ConversationList} from './components/ConversationList';
import {Icon} from './components/Icon';
import {InfoPanel} from './components/InfoPanel';
import {MessageList} from './components/MessageList';
import {getPresence} from './components/presence';
import {getTitle} from './state/messenger';
import {useMessenger} from './state/useMessenger';

export function App() {
    const {state, dispatch, send} = useMessenger();
    const [showsInfo, setShowsInfo] = useState(() => window.innerWidth > 1100);
    // On a phone, the list and the conversation take turns.
    const [showsConversation, setShowsConversation] = useState(false);
    const conversation = state.conversations.find((candidate) => candidate.id === state.activeId)!;
    const {id, memberIds, color, emoji} = conversation;
    const classes = ['messenger', showsInfo && 'with-info', showsConversation && 'with-conversation'].filter(Boolean).join(' ');

    return (
        <div className={classes} style={{'--accent': color} as CSSProperties}>
            <ConversationList conversations={state.conversations} activeId={id} onOpen={(openedId) => {
                dispatch({type: 'open', id: openedId});
                setShowsConversation(true);
            }} />
            <main className="chat">
                <header>
                    <button type="button" className="back" aria-label="Back to conversations" onClick={() => setShowsConversation(false)}><Icon name="back" /></button>
                    <Avatar memberIds={memberIds} size={40} />
                    <div className="who">
                        <h2>{getTitle(conversation)}</h2>
                        <p>{getPresence(memberIds)}</p>
                    </div>
                    <button type="button" aria-label="Conversation information" aria-pressed={showsInfo} onClick={() => setShowsInfo(!showsInfo)}><Icon name="info" /></button>
                </header>
                <MessageList conversation={conversation} onReact={(messageId, reaction) => dispatch({type: 'react', id, messageId, reaction})} />
                <Composer key={id} emoji={emoji} onSend={(text) => send(id, memberIds, text)} />
            </main>
            {showsInfo && <InfoPanel conversation={conversation} onCustomize={(changes) => dispatch({type: 'customize', id, changes})} onClose={() => setShowsInfo(false)} />}
        </div>
    );
}
