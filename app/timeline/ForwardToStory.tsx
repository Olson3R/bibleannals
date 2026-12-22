'use client';

import { useEffect } from 'react';

/** Moves on to the story, keeping a link's #period-… so the story can open that era. */
export function ForwardToStory() {
  useEffect(() => {
    const { hash } = window.location;
    window.location.replace(`/${hash.startsWith('#period-') ? hash : ''}`);
  }, []);
  return null;
}
