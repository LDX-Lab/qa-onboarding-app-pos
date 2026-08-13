"use client";

import { useEffect, useState } from "react";

/**
 * El estado del POS vive en localStorage, por lo que el primer render del
 * servidor no lo conoce. Este hook evita diferencias de hidratación.
 */
export function useMounted() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted;
}
