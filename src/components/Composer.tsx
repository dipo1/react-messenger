import {type KeyboardEvent, useState} from 'react';
import {Icon} from './Icon';

const EMOJI = ['😀', '😂', '😍', '😎', '🤔', '😢', '🙏', '👏', '💪', '🔥', '🎉', '❤️'];

export function Composer({emoji, onSend}: {emoji: string; onSend: (text: string) => void}) {
    const [text, setText] = useState('');
    const [isPicking, setIsPicking] = useState(false);
    const isEmpty = text.trim() === '';

    const send = () => {
        onSend(isEmpty ? emoji : text.trim());
        setText('');
        setIsPicking(false);
    };

    const handleKey = (e: KeyboardEvent) => {
        // Enter also confirms a word in Japanese and other input methods, which must not send it.
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (!isEmpty) {
                send();
            }
        }
    };

    return (
        <form className="composer" onSubmit={(e) => {
            e.preventDefault();
            send();
        }}>
            <textarea rows={1} placeholder="Type a message..." aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={handleKey} />
            <div className="emoji-button">
                <button type="button" aria-label="Choose an emoji" aria-expanded={isPicking} onClick={() => setIsPicking(!isPicking)}><Icon name="smile" /></button>
                {isPicking && (
                    <div className="picker">
                        {EMOJI.map((choice) => <button key={choice} type="button" onClick={() => setText(text + choice)}>{choice}</button>)}
                    </div>
                )}
            </div>
            <button type="submit" className="send" aria-label={isEmpty ? `Send ${emoji}` : 'Send'}>{isEmpty ? emoji : <Icon name="send" />}</button>
        </form>
    );
}
