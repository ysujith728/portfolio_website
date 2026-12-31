import type { ReactNode } from "react";
import { NavNode, type NodeActions } from "./NavNode";
import { NAVIGATION_DESTINATIONS } from "../../data/navigation";
import type { DestinationId } from "../../types/agent";

const primary = ["projects", "resume", "about", "contact"].map(
  id => NAVIGATION_DESTINATIONS.find(item => item.id === id)!
);

export function CommandNavRing({ locked, children, ...actions }: NodeActions & {
  locked?: DestinationId; children: ReactNode;
}) {
  return (
    <div className="command-stage">
      {children}
      <nav aria-label="Portfolio">
        {primary.map(destination => (
          <NavNode key={destination.id} destination={destination} locked={locked === destination.id} {...actions} />
        ))}
      </nav>
    </div>
  );
}
