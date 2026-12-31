import { AWARDS, CERTIFICATIONS, COURSES } from "../../data/profile";

const groups = [
  { title: "Certificates", items: CERTIFICATIONS },
  { title: "Courses", items: COURSES },
];

export function CertificatesSection() {
  return (
    <div className="prose-panel">
      {AWARDS.map(award => <p className="lead" key={award.name}>{award.name}, {award.when}</p>)}
      {groups.map(group => (
        <section key={group.title}>
          <h3 className="group-title">{group.title}</h3>
          <ul className="ledger">
            {group.items.map(item => (
              <li key={item.name}>
                <div><strong>{item.name}</strong><p>{item.issuer}</p></div>
                <div><p>{item.when}</p></div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
