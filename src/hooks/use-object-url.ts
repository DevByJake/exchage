"use client";

import { useEffect, useState } from "react";

/**
 * Preview URL for a local File, revoked when the file changes or the component
 * unmounts (no leaked blob memory).
 */
export function useObjectUrl(file: File | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    const next = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with an external resource (blob URL)
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl(null);
    };
  }, [file]);

  return file ? url : null;
}
