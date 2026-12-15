'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { api } from '~/lib/api';

/**
 * The Dispatch — the newsletter form (direction.md §7.13). Contract (do not change):
 *   <Dispatch />                     full Paper-sunk band with Oxford rule
 *   <Dispatch variant="compact" />   inline form only (email + Subscribe), no band,
 *                                    works on any ground; used inside the reader.
 *
 * Email only — no name field. The submit goes through `api.subscribe(email)`.
 */

interface DispatchProps {
  variant?: 'band' | 'compact';
}

type FormState = 'idle' | 'sending' | 'success' | 'error';

export default function Dispatch({ variant = 'band' }: DispatchProps) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<FormState>('idle');
  const [error, setError] = useState('');

  const id = useId();
  const inputId = `${id}-email`;
  const errorId = `${id}-error`;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state === 'sending') return;
    setState('sending');
    setError('');
    try {
      const res = await api.subscribe(email.trim());
      if (res?.success) {
        setState('success');
      } else {
        setState('error');
        const message = res?.message ?? '';
        setError(message.length > 0 ? message : 'We could not add you right now. Please try again.');
      }
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message?: unknown }).message)
          : '';
      setState('error');
      setError(message || 'We could not add you right now. Please try again.');
    }
  };

  const form = (
    <form className="rb-dispatch__form" onSubmit={handleSubmit}>
      {state === 'success' ? (
        <div className="rb-dispatch__done" role="status" aria-live="polite">
          <p>Check your inbox to confirm your subscription.</p>
        </div>
      ) : (
        <>
          <div className="rb-dispatch__row">
            <div className="rb-dispatch__field">
              <label className="rb-label" htmlFor={inputId}>
                Email address
              </label>
              <input
                id={inputId}
                className="rb-dispatch__input"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={state === 'error' || undefined}
                aria-describedby={state === 'error' ? errorId : undefined}
              />
            </div>
            <button
              type="submit"
              className="rb-btn rb-btn--primary rb-dispatch__submit"
              disabled={state === 'sending'}
            >
              {state === 'sending' ? 'Subscribing…' : 'Subscribe'}
            </button>
          </div>
          {state === 'error' && (
            <p id={errorId} className="rb-dispatch__error" aria-live="polite">
              {error}
            </p>
          )}
        </>
      )}
      {variant === 'band' && state !== 'success' && (
        <p className="rb-dispatch__note rb-small rb-muted">
          By subscribing you agree to our <Link href="/privacy">Privacy Policy</Link>.
        </p>
      )}
    </form>
  );

  if (variant === 'compact') {
    return <div className="rb-dispatch rb-dispatch--compact">{form}</div>;
  }

  return (
    <section id="dispatch" className="rb-section rb-section--flush-top rb-ground-sunk rb-dispatch">
      <div className="rb-wrap">
        <hr className="rb-oxford" aria-hidden="true" />
        <div className="rb-cols rb-dispatch__cols">
          <div className="rb-dispatch__intro">
            <h2 className="rb-display-m">The Royal Bird Dispatch</h2>
            <p className="rb-body rb-muted">
              One letter per release: new issues and notes from the studio. Nothing else.
            </p>
          </div>
          <div className="rb-dispatch__panel">{form}</div>
        </div>
      </div>
    </section>
  );
}
