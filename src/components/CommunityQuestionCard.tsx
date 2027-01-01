import type { CatalogQuestion } from "../atlas/catalog";
import mainePhoto from "../assets/community-maine.jpg.asset.json";
import pennsylvaniaPhoto from "../assets/community-pennsylvania.jpg.asset.json";
import massachusettsPhoto from "../assets/community-massachusetts.jpg.asset.json";
import dcPhoto from "../assets/community-dc.jpg.asset.json";
import newJerseyPhoto from "../assets/community-new-jersey.jpg.asset.json";

type Photo = { src: string; alt: string };

/* Editorial images illustrate the topic; their alt text does not claim to show the named town. */
const PHOTOS: Record<string, Photo> = {
  ME: { src: mainePhoto.url, alt: "Waves breaking over a rocky shoreline" },
  PA: { src: pennsylvaniaPhoto.url, alt: "Industrial buildings and smokestacks beneath a cloudy sky" },
  MA: { src: massachusettsPhoto.url, alt: "A busy city street lined with tall buildings" },
  DC: { src: dcPhoto.url, alt: "A dense city skyline in evening light" },
  NJ: { src: newJerseyPhoto.url, alt: "A sandy beach and ocean at sunrise" },
};

export type CommunityQuestionCardProps = {
  question: CatalogQuestion;
  place: string;
  /** Supply a real status from the question record; never invent participation totals. */
  status?: string;
};

export function CommunityQuestionCard({ question, place, status }: CommunityQuestionCardProps) {
  const photo = PHOTOS[question.s];
  return (
    <li className={`community-card ${question.s}`}>
      {photo ? (
        <div className="community-card-media">
          <img
            className="community-card-photo"
            src={photo.src}
            alt={photo.alt}
            width={1200}
            height={675}
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : null}
      <div className="community-card-content">
        <p className="lplace">
          {place}
          <span>{question.place}</span>
        </p>
        <p className="community-card-topic">{question.t}</p>
        <h3>{question.q}</h3>
        <p className="community-card-summary">
          <strong>{question.fig}</strong> {question.fact}
        </p>
        {status ? <p className="community-card-status">{status}</p> : null}
        <p className="fsrc">
          Source: {question.src.map(([text, url], index) => (
            <span key={url}>
              {index ? ", " : ""}
              <a href={url}>{text}</a>
            </span>
          ))}
          . Checked December 2026.
        </p>
        <button
          className="b"
          data-a="open"
          data-v={question.id}
          aria-label={`See the three options: ${question.t}, ${place}`}
        >
          See the three options
        </button>
      </div>
    </li>
  );
}
