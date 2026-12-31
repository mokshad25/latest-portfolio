import s from "./work.module.css";

const STEPS = [
  { name: "Logs", text: "Files are followed as they grow" },
  { name: "Parse and mask", text: "Emails, cards and tokens are hidden" },
  { name: "Group", text: "Similar lines become one pattern" },
  { name: "Compare with normal", text: "Each service has its own baseline" },
  { name: "Alert", text: "Rated by severity, with a reason" },
  { name: "Dashboard", text: "Updates live" },
];

/** TREMOR's path from a log line to the dashboard. */
export function PipelineDiagram() {
  return (
    <ol className={s.pipeline}>
      {STEPS.map((step) => (
        <li key={step.name}>
          <strong>{step.name}</strong>
          <span>{step.text}</span>
        </li>
      ))}
    </ol>
  );
}
