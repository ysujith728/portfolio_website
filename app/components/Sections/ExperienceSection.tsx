import { EDUCATION, EXPERIENCE } from "../../data/profile";

export function ExperienceSection() {
  return (
    <div className="prose-panel">
      {EXPERIENCE.map(item => (
        <section key={item.role}>
          <div className="row-head"><h3>{item.role}</h3><span>{item.when}</span></div>
          <ul className="points">{item.points.map(point => <li key={point}>{point}</li>)}</ul>
        </section>
      ))}
      <section>
        <h3 className="group-title">Education</h3>
        <ul className="ledger">
          {EDUCATION.map(item => (
            <li key={item.place}>
              <div><strong>{item.place}</strong><p>{item.course}</p></div>
              <div><strong>{item.score}</strong><p>{item.when}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
