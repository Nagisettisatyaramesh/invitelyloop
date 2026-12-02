"use client";

import { useEffect, useState } from "react";
import { Agentation } from "agentation";

// The Agentation feedback toolbar (development only): notes made on the page are sent to the
// local agentation-mcp server, where the coding agent picks them up. Only on the top-level
// page, never inside the phone previews (which are pages of this site in an iframe). Raised
// above the invitation's music button, which sits in the same corner (globals.css).
export function AgentationToolbar() {
  const [topLevel, setTopLevel] = useState(false);
  useEffect(() => setTopLevel(window.self === window.top), []);
  return topLevel ? <Agentation endpoint="http://localhost:4747" appName="Invite Loop" className="agentation-dev" /> : null;
}
