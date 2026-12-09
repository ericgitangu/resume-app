/**
 * AgentPlane case study. Server Component: no client JS of its own. Rendered
 * on the server by `page.tsx` and handed to the client ProjectGrid as a
 * ReactNode, so the dialog body costs nothing at hydration.
 *
 * Tech logos: react-icons/si (Simple Icons). Already a dependency, tree-shaken
 * per icon, rendered on the server so none of it reaches the client bundle.
 */
import type { IconType } from "react-icons";
import {
  SiAnthropic,
  SiCockroachlabs,
  SiDocker,
  SiFastapi,
  SiGooglecloud,
  SiLangchain,
  SiNextdotjs,
  SiOpentelemetry,
  SiPydantic,
  SiPython,
  SiReactquery,
  SiSqlalchemy,
  SiTypescript,
  SiUpstash,
  SiVercel,
} from "react-icons/si";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";

const DEMO_URL = "https://agent-plane.ericgitangu.com";

const STOPS = [
  {
    name: "DecomposerAgent",
    job: "Splits the epic into 3 to 7 sub-issues.",
    guard:
      "Claude is called with forced tool-use, so the reply must fit a schema. Nothing is scraped out of prose.",
  },
  {
    name: "EstimatorAgent",
    job: "Gives every sub-issue Fibonacci story points.",
    guard: "Whatever the model returns is clamped onto the Fibonacci scale before it is stored.",
  },
  {
    name: "AssignerAgent",
    job: "Recommends an owner from the skills-tagged member roster.",
    guard: "A member ID that is not on the roster is rejected, so a made-up person never gets work.",
  },
];

const SAMPLE_ROWS = [
  { title: "Map data sources and owners", points: 3, skill: "data engineering" },
  { title: "Define the ingestion contract", points: 5, skill: "backend" },
  { title: "Build the review dashboard", points: 8, skill: "frontend" },
  { title: "Write the runbook", points: 2, skill: "technical writing" },
];

const HOLDS: { key: string; lead: string; body: string }[] = [
  {
    key: "astream_events",
    lead: "Each worker streams as it finishes.",
    body: "LangGraph emits events per node and the API relays them over SSE, so the first agent's sub-issues are on screen while the second is still thinking.",
  },
  {
    key: "MemorySaver",
    lead: "Progress is checkpointed within a run.",
    body: "The supervisor tracks each worker in-process. It is in-memory because CockroachDB is not compatible with the Postgres checkpointer, so a restart does not resume a run.",
  },
  {
    key: "sliding window",
    lead: "Spend has a ceiling.",
    body: "An in-process sliding-window limiter and a daily run cap bound Claude spend. Upstash Redis is optional, for a distributed limit.",
  },
];

const PLACES: { icon: IconType; where: string; what: string }[] = [
  { icon: SiVercel, where: "Vercel", what: "Next.js 14 frontend" },
  { icon: SiGooglecloud, where: "GCP Cloud Run, africa-south1", what: "FastAPI backend, scales to zero" },
  { icon: SiCockroachlabs, where: "CockroachDB Basic", what: "Workspace, project and issue hierarchy" },
  { icon: SiUpstash, where: "Upstash Redis", what: "Optional distributed rate limiting" },
  { icon: SiAnthropic, where: "Anthropic Claude", what: "Structured output through forced tool-use" },
];

const STACK: { icon: IconType; name: string }[] = [
  { icon: SiPython, name: "Python 3.12" },
  { icon: SiFastapi, name: "FastAPI" },
  { icon: SiLangchain, name: "LangGraph, LangChain" },
  { icon: SiSqlalchemy, name: "SQLAlchemy 2.0" },
  { icon: SiPydantic, name: "Pydantic v2" },
  { icon: SiNextdotjs, name: "Next.js 14" },
  { icon: SiTypescript, name: "TypeScript" },
  { icon: SiReactquery, name: "TanStack Query" },
  { icon: SiOpentelemetry, name: "OpenTelemetry" },
  { icon: SiDocker, name: "Docker" },
];

export default function AgentPlaneCaseStudy() {
  return (
    <div className="ap-study">
      <header className="ap-head">
        <DialogTitle className="ap-title">AgentPlane</DialogTitle>
        <div className="ap-intro">
          <DialogDescription className="ap-lede">
            Describe an epic. Three agents return a plan: sub-issues, estimates and owners,
            streamed one worker at a time.
          </DialogDescription>
          <a className="ap-link" href={DEMO_URL} target="_blank" rel="noopener noreferrer">
            Open the live demo
          </a>
        </div>
      </header>

      <section aria-labelledby="ap-run" className="ap-block">
        <h3 id="ap-run" className="ap-h3">
          One run, top to bottom
        </h3>
        <ol className="ap-line">
          {STOPS.map((s, i) => (
            <li key={s.name} className="ap-stop" style={{ "--i": i, "--d": `${300 + i * 650}ms` } as React.CSSProperties}>
              <span className="ap-mark" aria-hidden>
                {i + 1}
              </span>
              <div className="ap-stop-body">
                <h4 className="ap-agent">{s.name}</h4>
                <p className="ap-job">{s.job}</p>
                <p className="ap-guard">{s.guard}</p>
              </div>
              {i < STOPS.length - 1 && (
                <span className="ap-ckpt" style={{ "--d": `${650 + i * 650}ms` } as React.CSSProperties}>
                  checkpoint, in memory
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="ap-out" className="ap-block ap-block--wide">
        <h3 id="ap-out" className="ap-h3">
          What the plan looks like as it fills in
        </h3>
        <figure className="ap-sample">
          <table>
            <thead>
              <tr>
                <th scope="col" data-col="1">
                  Sub-issue<small>from the Decomposer</small>
                </th>
                <th scope="col" data-col="2" className="ap-num">
                  Points<small>from the Estimator</small>
                </th>
                <th scope="col" data-col="3">
                  Owner skill<small>from the Assigner</small>
                </th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_ROWS.map((r) => (
                <tr key={r.title}>
                  <td data-col="1">{r.title}</td>
                  <td data-col="2" className="ap-num">
                    {r.points}
                  </td>
                  <td data-col="3">{r.skill}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <figcaption>
            Sample data for the epic &ldquo;Stand up a data intake portal&rdquo;. Shaped like a run,
            not a recording of one.
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="ap-holds" className="ap-block">
        <h3 id="ap-holds" className="ap-h3">
          What keeps it running
        </h3>
        <dl className="ap-holds">
          {HOLDS.map((h) => (
            <div key={h.key}>
              <dt>{h.key}</dt>
              <dd>
                <strong>{h.lead}</strong> {h.body}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="ap-where" className="ap-block">
        <h3 id="ap-where" className="ap-h3">
          Where it lives
        </h3>
        <ul className="ap-places">
          {PLACES.map(({ icon: Icon, where, what }) => (
            <li key={where}>
              <Icon aria-hidden className="size-4" />
              <span>
                <strong>{where}</strong> {what}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ap-stack" className="ap-block">
        <h3 id="ap-stack" className="ap-h3">
          Built with
        </h3>
        <ul className="ap-stack">
          {STACK.map(({ icon: Icon, name }) => (
            <li key={name}>
              <Icon aria-hidden className="size-4" />
              {name}
            </li>
          ))}
        </ul>
      </section>

      <footer className="ap-foot">
        Public pages on the demo are read-only. Creating or editing issues and running the agents
        needs a demo access code. The seeded workspace is called Deveric AI Labs.
      </footer>
    </div>
  );
}
