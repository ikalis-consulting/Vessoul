import { Button } from "@/components/ui/button";
import { picture, type Picture } from "@/atlas/option-words";

export type RankingOption = {
  id: string;
  l: string;
  s?: string;
  h?: string;
  c?: string;
  p: Picture;
  src?: [string, string][];
  by?: string;
  from?: string;
  place?: string;
  status?: string;
};

type Props = {
  options: RankingOption[];
  order: string[];
  more: Record<string, boolean>;
  demo: boolean;
  slots: (string | null)[];
};

const DRAFTS = "The options are drafts for discussion, not official proposals.";
const neutralButton = "b hover:bg-transparent hover:text-current";

function SourceLinks({ sources }: { sources: [string, string][] }) {
  return (
    <>
      {sources.map(([text, url], index) => (
        <span key={`${text}-${url}`}>
          {index ? ", " : ""}
          <a href={url}>{text}</a>
        </span>
      ))}
    </>
  );
}

function DetailsButton({ option, open }: { option: RankingOption; open: boolean }) {
  return (
    <button
      type="button"
      className="lnk"
      data-a="qkmore"
      data-v={option.id}
      aria-expanded={open}
      aria-controls={`qm-${option.id}`}
    >
      {open ? "Less" : "Details"}
      <span className="sronly"> about {option.l}</span>
    </button>
  );
}

function Details({ option }: { option: RankingOption }) {
  const sources = option.src ?? [];
  const hasFacts = Boolean(option.h);
  return (
    <div className="qmore" id={`qm-${option.id}`}>
      {option.by ? <p>{option.by}.</p> : null}
      {option.from ? <p>Built from: {option.from}.</p> : null}
      {option.place ? <p>{[option.place, option.status].filter(Boolean).join(". ")}.</p> : null}
      {sources.length ? (
        <p>
          {hasFacts ? "About this question" : "Source"}: <SourceLinks sources={sources} />
        </p>
      ) : option.h || option.by || option.from ? null : (
        <p>No source has been added for this option yet.</p>
      )}
      {!hasFacts ? <p>Nobody has written down yet who this helps and what it costs.</p> : null}
      <p>{DRAFTS}</p>
    </div>
  );
}

function OptionCard({
  option,
  index,
  count,
  selected,
  detailsOpen,
  demo,
}: {
  option: RankingOption;
  index: number;
  count: number;
  selected: boolean;
  detailsOpen: boolean;
  demo: boolean;
}) {
  const sources = option.src ?? [];
  const details = !demo && detailsOpen;
  return (
    <li
      className={`qcard${selected ? " on" : ""}`}
      data-id={option.id}
      data-a={selected ? undefined : "qkplace"}
      data-v={selected ? undefined : option.id}
    >
      <button
        type="button"
        className="qnum"
        data-a="qkplace"
        data-v={option.id}
        aria-pressed={selected}
        aria-label={`${option.l}: ${selected ? `number ${index + 1}. Take it back` : "no place yet. Give it the next free place"}`}
      >
        {selected ? index + 1 : ""}
      </button>
      <div className="qart" dangerouslySetInnerHTML={{ __html: picture(option.p) }} />
      <div className="qtx">
        <h3>{option.l}</h3>
        {option.s ? <p>{option.s}</p> : null}
        {option.h ? (
          <dl className="qfacts">
            <div>
              <dt>Helps</dt>
              <dd>{option.h}</dd>
            </div>
            <div>
              <dt>Costs</dt>
              <dd>{option.c}</dd>
            </div>
          </dl>
        ) : null}
        <div className="qfoot">
          <p className="qevidence">
            <strong>Evidence:</strong>{" "}
            {sources.length ? <SourceLinks sources={sources} /> : "No source has been added for this option yet."}
          </p>
          <div className="qctl">
            {!demo ? <DetailsButton option={option} open={detailsOpen} /> : null}
            <Button
              type="button"
              variant="ghost"
              className={neutralButton}
              data-a="qkup"
              data-v={option.id}
              aria-label={`Move ${option.l} up`}
              disabled={index === 0}
            >
              ↑
            </Button>
            <Button
              type="button"
              variant="ghost"
              className={neutralButton}
              data-a="qkdown"
              data-v={option.id}
              aria-label={`Move ${option.l} down`}
              disabled={index === count - 1}
            >
              ↓
            </Button>
          </div>
        </div>
      </div>
      <span className="qgrip" aria-hidden="true" />
      {details ? <Details option={option} /> : null}
    </li>
  );
}

/** Presentational React list; the Atlas engine owns all actions and ranking state. */
export function RankingOptions({ options, order, more, demo, slots }: Props) {
  const byId = new Map(options.map((option) => [option.id, option]));
  return (
    <ol className="qcards" id="qcards">
      {order.map((id, index) => {
        const option = byId.get(id);
        if (!option) return null;
        return (
          <OptionCard
            key={id}
            option={option}
            index={index}
            count={order.length}
            selected={slots[index] === id}
            detailsOpen={Boolean(more[id])}
            demo={demo}
          />
        );
      })}
    </ol>
  );
}
