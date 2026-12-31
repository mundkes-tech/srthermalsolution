"use client";

import { useEffect } from "react";
import { useMachine } from "./Machine";

/** Review page only: lets the capture script pose the model for the still pictures. */
export function Hold() {
  const { goals } = useMachine();
  useEffect(() => { Object.assign(window, { furnaceGoal: goals.hero }); }, [goals]);
  return null;
}
