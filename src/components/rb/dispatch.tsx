'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { api } from '~/lib/api';

/**
 * The Dispatch — the newsletter form (direction.md §7.13). Contract (do not change):
 *   <Dispatch />                     full Paper-sunk band with Oxford rule
 *   <Dispatch variant="compact" />   inline form only (email + Subscribe), no band,
 *                                    works on any ground; used inside the reader.
 *
 * Email only — no name field. The submit goes through `api.subscribe(email)`.
 *
 * Motion (plans 005, item 3): the form layer and the success layer share one
 * grid cell so the container never changes height; `data-state` on the form
 * drives an interruptible CSS crossfade (form fades and blurs out, the
 * message and its drawn check mark arrive one beat later). The aria-live
 * region is mounted from the start and stays empty until success, so the
 * announcement is reliable.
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
  const inputRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // Focus follows the state change (review 005, block item 6): on error back
  // to the email input so it can be corrected; on success to the confirmation
  // message, so keyboard and screen-reader users land on the announcement.
  useEffect(() => {
    if (state === 'error') inputRef.current?.focus();
    if (state === 'success') doneRef.current?.focus();
  }, [state]);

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
        setError(message.length > 0 ? message : "We couldn't add you right now. Please try again.");
      }
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message?: unknown }).message)
          : '';
      setState('error');
      setError(message || "We couldn't add you right now. Please try again.");
    }
  };

  const form = (
    <form
      className="rb-dispatch__form"
      data-state={state === 'success' ? 'done' : state}
      onSubmit={handleSubmit}
    >
      <div className="rb-dispatch__stack">
        <div className="rb-dispatch__layer rb-dispatch__layer--form">
          <div className="rb-dispatch__row">
            <div className="rb-dispatch__field">
              <label className="rb-label" htmlFor={inputId}>
                Email address
              </label>
              <input
                id={inputId}
                ref={inputRef}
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
            <p id={errorId} className="rb-dispatch__error" role="alert">
              {error}
            </p>
          )}
          {variant === 'band' && (
            <p className="rb-dispatch__note rb-small rb-muted">
              By subscribing you agree to our <Link href="/privacy">Privacy Policy</Link>.
            </p>
          )}
        </div>
        {/* The live region is mounted from the start and filled only on success: an always-present
            message would be read out before anyone subscribes, and never announced (opacity is not a
            content change). The layer keeps the crossfade; the form layer keeps the cell's height.
            It takes programmatic focus on success (tabIndex −1, never in the tab order). */}
        <div
          ref={doneRef}
          className="rb-dispatch__layer rb-dispatch__layer--done"
          role="status"
          aria-live="polite"
          tabIndex={-1}
        >
          {state === 'success' ? (
            <div className="rb-dispatch__done">
              <svg
                className="rb-dispatch__check"
                viewBox="0 0 20 20"
                width="20"
                height="20"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M3 11.5 8 16.5 17 4.5" pathLength={1} />
              </svg>
              <p>Check your inbox to confirm your subscription.</p>
            </div>
          ) : null}
        </div>
      </div>
    </form>
  );

  if (variant === 'compact') {
    return <div className="rb-dispatch rb-dispatch--compact">{form}</div>;
  }

  return (
    <section id="dispatch" className="rb-section rb-section--flush-top rb-ground-sunk rb-dispatch">
      <div className="rb-wrap">
        <hr className="rb-oxford" aria-hidden="true" data-reveal="rule" />
        <div className="rb-cols rb-dispatch__cols">
          {/* The copy starts at 60% of the rule's 700ms draw (420ms), so the band
              opens as one motion; the form itself stays interactive and still. */}
          <div className="rb-dispatch__intro" data-reveal-stagger data-reveal-size="s" data-reveal-base="420">
            <h2 className="rb-display-m">The Royal Bird Dispatch</h2>
            <p className="rb-body rb-muted">
              One letter per release: new issues and notes from us. Nothing else.
            </p>
          </div>
          <div className="rb-dispatch__panel">{form}</div>
        </div>
      </div>
    </section>
  );
}
