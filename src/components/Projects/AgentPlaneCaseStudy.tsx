/**
 * AgentPlane case study. Server Component: it ships no client JS of its own.
 * It is rendered on the server by `page.tsx` and handed to the (client)
 * ProjectGrid as a ReactNode, so the dialog body costs zero hydration.
 *
 * Tech logos: react-icons/si (Simple Icons). Already a dependency, tree-shaken
 * per icon, and rendered on the server so none of it reaches the client bundle.
 * Chosen over inline SVGs (hand-maintained, brand-accuracy drift) and over
 * adding a second icon package.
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
import { ExternalLink, KeyRound, ShieldCheck, Radio, History, Gauge } from "lucide-react";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";

const DEMO_URL = "https://agent-plane.ericgitangu.com";

type Agent = {
  id: "dec" | "est" | "asg";
  name: string;
  job: string;
  guard: string;
};

const AGENTS: Agent[] = [
  {
    id: "dec",
    name: "DecomposerAgent",
    job: "Splits an epic into 3 to 7 sub-issues.",
    guard:
      "Anthropic forced tool-use binds the reply to a schema, so nothing is scraped out of prose.",
  },
  {
    id: "est",
    name: "EstimatorAgent",
    job: "Gives each sub-issue Fibonacci story points.",
    guard: "Values are clamped to the Fibonacci scale, so a stray 4 or 6 cannot slip through.",
  },
  {
    id: "asg",
    name: "AssignerAgent",
    job: "Recommends an owner from the skills-tagged member roster.",
    guard: "Any member ID that is not on the roster is rejected as a hallucination.",
  },
];

const SAMPLE_ROWS = [
  { title: "Map data sources and owners", points: 3, skill: "data engineering" },
  { title: "Define the ingestion contract", points: 5, skill: "backend" },
  { title: "Build the review dashboard", points: 8, skill: "frontend" },
  { title: "Write the runbook", points: 2, skill: "technical writing" },
];

const BETWEEN: { icon: typeof Radio; title: string; body: string }[] = [
  {
    icon: Radio,
    title: "Streams per worker",
    body: "LangGraph astream_events feeds an SSE channel, so each agent's output appears the moment it finishes, not after the whole run.",
  },
  {
    icon: History,
    title: "Resumes, does not restart",
    body: "AsyncPostgresSaver checkpoints the graph state after each worker. A failure part-way keeps the work already done.",
  },
  {
    icon: Gauge,
    title: "Spend has a ceiling",
    body: "Upstash Redis runs a sliding-window rate limit per workspace, so a loop or a bad actor cannot run up the LLM bill.",
  },
];

const PLACES: { icon: IconType; where: string; what: string }[] = [
  { icon: SiVercel, where: "Vercel", what: "Next.js 14 frontend" },
  {
    icon: SiGooglecloud,
    where: "GCP Cloud Run, africa-south1",
    what: "FastAPI backend, scale-to-zero",
  },
  {
    icon: SiCockroachlabs,
    where: "CockroachDB Basic (free)",
    what: "Workspace, project and issue hierarchy",
  },
  { icon: SiUpstash, where: "Upstash Redis", what: "Sliding-window rate limiting" },
  { icon: SiAnthropic, where: "Anthropic Claude", what: "Forced tool-use for structured output" },
];

const STACK: { icon: IconType; name: string }[] = [
  { icon: SiPython, name: "Python 3.12" },
  { icon: SiFastapi, name: "FastAPI" },
  { icon: SiLangchain, name: "LangGraph and LangChain" },
  { icon: SiAnthropic, name: "Claude" },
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
        <div>
          <DialogTitle className="ap-title">AgentPlane</DialogTitle>
          <DialogDescription className="ap-lede">
            Describe an epic. Three agents hand back a plan: sub-issues, estimates and owners,
            streamed as each one finishes.
          </DialogDescription>
        </div>
        <a
          className="ap-cta"
          href={DEMO_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink aria-hidden className="size-4" />
          Open the live demo
        </a>
      </header>

      <section aria-labelledby="ap-pipeline" className="ap-section">
        <h3 id="ap-pipeline" className="ap-h3">
          The pipeline, in the order it runs
        </h3>

        <div className="ap-trace">
          <div className="ap-rail" aria-hidden>
            <span className="ap-pulse" />
          </div>
          <ol className="ap-stages">
            {AGENTS.map((a, i) => (
              <li
                key={a.id}
                className="ap-stage"
                data-agent={a.id}
                style={{ "--d": `${i * 380}ms` } as React.CSSProperties}
              >
                <span className="ap-node" aria-hidden>
                  {i + 1}
                </span>
                <h4 className="ap-agent">{a.name}</h4>
                <p className="ap-job">{a.job}</p>
                <p className="ap-guard">
                  <ShieldCheck aria-hidden className="size-4 shrink-0" />
                  <span>{a.guard}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>

        <figure className="ap-sample">
          <figcaption>
            Illustrative output for the epic &ldquo;Stand up a data intake portal&rdquo;. Shaped like a
            real run, not a recording of one.
          </figcaption>
          <table>
            <thead>
              <tr>
                <th scope="col">Sub-issue</th>
                <th scope="col" className="ap-num">
                  Points
                </th>
                <th scope="col">Owner skill</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_ROWS.map((r) => (
                <tr key={r.title}>
                  <td data-agent="dec">{r.title}</td>
                  <td data-agent="est" className="ap-num">
                    {r.points}
                  </td>
                  <td data-agent="asg">{r.skill}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      </section>

      <section aria-labelledby="ap-between" className="ap-section">
        <h3 id="ap-between" className="ap-h3">
          What holds it together
        </h3>
        <ul className="ap-between">
          {BETWEEN.map(({ icon: Icon, title, body }) => (
            <li key={title}>
              <Icon aria-hidden className="size-5" />
              <div>
                <h4>{title}</h4>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ap-runs" className="ap-section">
        <h3 id="ap-runs" className="ap-h3">
          Where it runs
        </h3>
        <dl className="ap-places">
          {PLACES.map(({ icon: Icon, where, what }) => (
            <div key={where}>
              <dt>
                <Icon aria-hidden className="size-4" />
                {where}
              </dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="ap-stack" className="ap-section">
        <h3 id="ap-stack" className="ap-h3">
          Stack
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
        <KeyRound aria-hidden className="size-4 shrink-0" />
        <p>
          Public pages on the demo are read-only. Creating or editing issues and running the AI
          agents needs a demo access code. The seeded workspace is called Deveric AI Labs.
        </p>
      </footer>
    </div>
  );
}
