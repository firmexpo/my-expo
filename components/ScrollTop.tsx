"use client";

import { useEffect } from "react";

/** Always open the page at the top so the hero is seen whole (browsers otherwise restore a mid-page scroll on refresh). */
export default function ScrollTop() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);
  return null;
}
