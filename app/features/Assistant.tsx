import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Send, Sparkles } from 'lucide-react';
import { sourceLabel, type Environment, type Profile } from '../../lib/domain';
import { recommendations } from '../../lib/advice';
import { type Message, prompts } from './conversation';

export default function Assistant({
  messages,
  add,
  profile,
  environment,
  demo,
}: {
  messages: Message[];
  add: React.Dispatch<React.SetStateAction<Message[]>>;
  profile: Profile;
  environment: Environment;
  demo: boolean;
}) {
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [allowAI, setAllowAI] = useState(false);
  const [error, setError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  async function send(queryText: string) {
    const query = queryText.trim();
    if (!query || busy) return;
    setQuestion('');
    setError('');
    setBusy(true);

    add(previous => [...previous, { role: 'user', text: query }]);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(18000),
        body: JSON.stringify({
          question: query,
          profile,
          demo,
          allowAI,
          history: messages.slice(-6).map(({ role, text }) => ({ role, text })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Assistant service failed to respond');
      }

      const result = await response.json();
      add(previous => [...previous, { ...result, role: 'assistant' }]);
    } catch {
      const fallbackText = recommendations(profile, environment, query).reply;
      setError('AI service temporarily unreachable. Showing deterministic scientific guidance.');
      add(previous => [
        ...previous,
        {
          text: fallbackText,
          mode: 'Deterministic Rules Engine (Fallback)',
          source: sourceLabel(environment),
          role: 'assistant',
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(question);
  }

  async function copyText(text: string, index: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      setError('Clipboard access is unavailable. Select the response text to copy it.');
    }
  }

  return (
    <section className="card assistant">
      <div className="section-heading">
        <h2>Ask about your family’s air quality</h2>
        {messages.length > 0 && (
          <button
            type="button"
            className="btn secondary compact"
            disabled={busy}
            onClick={() => {
              add([]);
              setError('');
            }}
          >
            Clear Conversation
          </button>
        )}
      </div>
      <p className="meta">
        Choose a question below or ask about your own plans.
      </p>

      {/* Quick Prompt Chips */}
      <div className="prompt-grid">
        {prompts.map(prompt => (
          <button
            type="button"
            className="btn secondary"
            key={prompt}
            disabled={busy}
            onClick={() => void send(prompt)}
          >
            <Sparkles size={14} color="var(--accent)" aria-hidden="true" />
            {prompt}
          </button>
        ))}
      </div>

      {/* Message Thread */}
      {messages.length > 0 && (
        <div className="thread" tabIndex={0} role="log" aria-label="Assistant conversation history" aria-live="polite">
          {messages.map((message, index) => (
            <article
              key={`${message.role}-${index}`}
              className={message.role === 'user' ? 'message user' : 'message reply'}
            >
              <div className="message-header">
                <b>{message.role === 'user' ? 'You' : message.mode || 'AIRWISE Assistant'}</b>
                {message.role === 'assistant' && (
                  <button
                    type="button"
                    className="plain copy-btn"
                    onClick={() => copyText(message.text, index)}
                    aria-label="Copy recommendation to clipboard"
                    title="Copy recommendation to clipboard"
                  >
                    {copiedIndex === index
                      ? <Check size={14} color="var(--accent)" aria-hidden="true" />
                      : <Copy size={14} aria-hidden="true" />}
                    {copiedIndex === index ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
              <p>{message.text}</p>
              {message.source && <small>Data Attribution: {message.source}</small>}
            </article>
          ))}
        </div>
      )}

      {busy && (
        <p role="status" className="banner info section-gap">
          <Sparkles size={16} aria-hidden="true" /> Analyzing environmental context and formulating personalized recommendations…
        </p>
      )}

      {error && <p className="banner warning" role="alert">{error}</p>}

      <form className="chat-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="user-question">
          Ask AIRWISE AI a question
        </label>
        <input
          id="user-question"
          aria-label="Ask AIRWISE AI a question"
          placeholder="Ask about outdoor play, winter smog, window opening, or commuting..."
          value={question}
          maxLength={800}
          onChange={e => setQuestion(e.target.value)}
          required
        />
        <button className="btn primary" type="submit" disabled={busy || !question.trim()} aria-label="Send message to AI assistant">
          <Send size={16} aria-hidden="true" /> Send
        </button>
      </form>

      {!demo && (
        <label className="check section-gap">
          <input
            type="checkbox"
            checked={allowAI}
            onChange={e => setAllowAI(e.target.checked)}
          />
          Share my question, recent conversation, household preferences and local conditions with the configured AI provider.
        </label>
      )}
    </section>
  );
}
