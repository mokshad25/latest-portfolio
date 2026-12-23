"use client";

import { useId, useState } from "react";
import s from "./trace.module.css";

const CAP = 100000;
const ORDER = 12000;
const HUMAN_AT = 0.9; // StockGuard's approvalThresholdRatio
const inr = (v: number) => `₹${v.toLocaleString("en-IN")}`;

function decide(spent: number) {
  const after = spent + ORDER;
  if (after > CAP) {
    const room = Math.max(0, CAP - spent);
    return {
      state: "blocked",
      title: "Blocked",
      body: room ? `It would pass the cap. The agent gets one retry, for ${inr(room)} at most.` : "The cap is already used up, so no smaller order would fit.",
    };
  }
  if (after >= CAP * HUMAN_AT) return { state: "waits", title: "Waits for a person", body: `It would take spending to ${Math.round((after / CAP) * 100)}% of the cap. Someone has to approve it.` };
  return { state: "allowed", title: "Goes ahead", body: "It is well inside the cap, so the order is placed and logged." };
}

/** StockGuard's spending rule, live: drag what is already spent and watch the decision change. */
export function PolicyGauge() {
  const [spent, setSpent] = useState(80000);
  const id = useId();
  const d = decide(spent);
  const w = (v: number) => `${(v / (CAP * 1.15)) * 100}%`;
  return (
    <figure className={s.policy} data-state={d.state}>
      <div className={s.policyHead}>
        <p>
          The agent wants to order <strong className="mono">{inr(ORDER)}</strong> of stock.
        </p>
        <output htmlFor={id} className={s.decision}>
          <strong>{d.title}</strong>
          <span className="small">{d.body}</span>
        </output>
      </div>
      <div className={s.gauge} aria-hidden>
        <span className={s.spent} style={{ width: w(spent) }} />
        <span className={s.order} style={{ left: w(spent), width: w(ORDER) }} />
        <span className={s.mark} style={{ left: w(CAP * HUMAN_AT) }}>
          <i className="mono">90%</i>
        </span>
        <span className={s.mark} data-cap style={{ left: w(CAP) }}>
          <i className="mono">Cap</i>
        </span>
      </div>
      <label htmlFor={id} className={s.slider}>
        <span>
          Already spent this month <strong className="mono">{inr(spent)}</strong>
        </span>
        <input id={id} type="range" min={0} max={CAP} step={1000} value={spent} onChange={(e) => setSpent(+e.target.value)} aria-valuetext={inr(spent)} style={{ "--v": `${(spent / CAP) * 100}%` } as React.CSSProperties} />
      </label>
      <figcaption className="small muted">The rule is StockGuard’s. The amounts are examples. The vendor list, overall cap and daily order limit are checked as well.</figcaption>
    </figure>
  );
}
