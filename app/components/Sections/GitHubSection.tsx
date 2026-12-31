"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { ACTIVITY, ACTIVITY_AS_OF } from "../../data/activity";
import { PROFILE } from "../../data/profile";
import { fetchRepos, type Repo } from "../../lib/github";

const peak = Math.max(...ACTIVITY.map(([, count]) => count));
const total = ACTIVITY.reduce((sum, [, count]) => sum + count, 0);

function ActivityChart() {
  const [active, setActive] = useState<number>();
  return (
    <figure className="activity">
      <figcaption>
        <h3>{total} commits since September 2025</h3>
        <p>Sujith’s commits to public repositories by month, counted on {ACTIVITY_AS_OF}. Most of December went into Orbit-Edge X.</p>
      </figcaption>
      <div className="bars" aria-hidden="true" onPointerLeave={() => setActive(undefined)}>
        {ACTIVITY.map(([month, count], index) => (
          <div key={month} className="bar" onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)}>
            {(active === index || (active === undefined && count === peak)) && <span className="bar-tip" style={{ bottom: count / peak * 100 + "%" }}><b>{count}</b>{active === index && <> {month}</>}</span>}
            <i style={{ height: count / peak * 100 + "%" }} />
          </div>
        ))}
      </div>
      <div className="bar-axis" aria-hidden="true">{ACTIVITY.map(([month], index) => <span key={month}>{index % 3 === 0 && index < ACTIVITY.length - 1 ? month : ""}</span>)}</div>
      <details>
        <summary>View as a table</summary>
        <table><thead><tr><th scope="col">Month</th><th scope="col">Commits</th></tr></thead>
          <tbody>{ACTIVITY.map(([month, count]) => <tr key={month}><td>{month}</td><td>{count}</td></tr>)}</tbody></table>
      </details>
    </figure>
  );
}

export function GitHubSection() {
  const [repos, setRepos] = useState<Repo[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetchRepos(controller.signal).then(setRepos).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  return (
    <div className="prose-panel">
      <ActivityChart />
      <section>
        <div className="row-head"><h3>Recently updated</h3>
          <a className="text-link" href={PROFILE.github} target="_blank" rel="noopener noreferrer">All repositories <ArrowUpRight size={16} /></a>
        </div>
        {failed ? <p role="status">GitHub didn’t respond. Use the link above to see the repositories there.</p>
          : !repos ? <p role="status">Loading from GitHub…</p>
          : <ul className="ledger">{repos.map(repo => (
            <li key={repo.name}>
              <div><strong><a href={repo.url} target="_blank" rel="noopener noreferrer">{repo.name}</a></strong>{repo.description && <p>{repo.description}</p>}</div>
              <div><p>{repo.language}</p><p>{new Date(repo.pushed).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}</p></div>
            </li>))}</ul>}
      </section>
    </div>
  );
}
