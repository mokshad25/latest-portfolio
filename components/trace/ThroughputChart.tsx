import s from "./trace.module.css";

/** go/bench/results.md, "TREMOR vs Vector vs Fluent Bit": mean of three runs, with the range. */
const ROWS = [
  { name: "TREMOR", mean: 236442, lo: 171000, hi: 291000, main: true },
  { name: "Vector", mean: 62407, lo: 54000, hi: 67000 },
  { name: "Fluent Bit", mean: 60570, lo: 55000, hi: 66000 },
];
const MAX = 300000;
const pct = (v: number) => `${(v / MAX) * 100}%`;

/** Events accepted per second when each pipeline is offered 600,000. One bar each, directly labelled. */
export function ThroughputChart() {
  return (
    <figure className={s.bars}>
      <p className={s.barsTitle}>Events accepted per second when flooded with 600,000</p>
      <div className={s.barsPlot}>
        {ROWS.map((r) => (
          <div key={r.name} className={s.row} data-main={r.main}>
            <span className={s.rowName}>{r.name}</span>
            <span className={s.rowTrack}>
              <span className={s.bar} style={{ width: pct(r.mean) }} />
              <span className={s.range} style={{ left: pct(r.lo), width: pct(r.hi - r.lo) }} title={`Range over three runs: ${r.lo.toLocaleString("en")} to ${r.hi.toLocaleString("en")}`} />
            </span>
            <span className={`${s.rowValue} mono`}>{r.mean.toLocaleString("en")}</span>
          </div>
        ))}
      </div>
      <figcaption className="small muted">
        Mean of three runs on one machine; the thin line shows the range. TREMOR also redacts, saves to disk before replying and detects. The other two ran near-default settings, so tuning could close the gap.
      </figcaption>
    </figure>
  );
}
