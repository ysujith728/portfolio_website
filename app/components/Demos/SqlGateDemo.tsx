"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { checkSql } from "../../lib/sqlGate";

const EXAMPLES = [
  { label: "Average fare", sql: "SELECT AVG(fare_amount) FROM trips" },
  { label: "Delete the data", sql: "DROP VIEW trips" },
  { label: "Hide a second command", sql: "SELECT 1; DROP VIEW trips" },
];

export function SqlGateDemo() {
  const [sql, setSql] = useState(EXAMPLES[0].sql);
  const result = checkSql(sql);
  return (
    <section className="demo" aria-labelledby="sql-title">
      <h4 id="sql-title">Try the SQL guard</h4>
      <p>The agent writes its own SQL, so every query passes this check first. It uses the project’s own rule. Nothing runs against a database here.</p>
      <div className="choices">{EXAMPLES.map(item => <button key={item.label} aria-pressed={sql === item.sql} onClick={() => setSql(item.sql)}>{item.label}</button>)}</div>
      <label>Query<textarea rows={2} spellCheck={false} maxLength={300} value={sql} onChange={event => setSql(event.target.value)} /></label>
      <p className="verdict" role="status" data-tone={!result.allowed ? "bad" : result.gap ? "warn" : "good"}>
        {result.allowed ? <Check size={19} /> : <X size={19} />}
        <span><strong>{result.allowed ? "Allowed through" : "Blocked"}</strong>
          {!result.allowed ? <code>{result.message}</code>
            : result.gap ? "The guard reads only the first keyword, so the second command gets past it. A read-only connection would close this gap."
              : "It starts with SELECT or WITH, so the agent may run it."}</span>
      </p>
    </section>
  );
}
