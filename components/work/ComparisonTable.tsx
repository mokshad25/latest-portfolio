import s from "./work.module.css";

/** github.com/mokshad25/Tremor, docs/EVAL.md: "TREMOR (WARNING+)" against "Static 5%". */
const ROWS = [
  ["Scenarios fully right", "10 of 10", "2 of 10"],
  ["Real incidents found", "7 of 7", "3 of 7"],
  ["False alarms per hour", "0", "7.74"],
];

export function ComparisonTable() {
  return (
    <figure className={s.compare}>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col">Tremor</th>
            <th scope="col">Fixed 5% limit</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([name, tremor, fixed]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td className="mono">{tremor}</td>
              <td className="mono">{fixed}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>
        248,557 simulated log lines, 2.6 hours of traffic. Tremor is counted from WARNING upwards; the fixed limit has no severity levels, so all its alerts count.
      </figcaption>
    </figure>
  );
}
