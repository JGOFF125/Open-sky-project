import Image from "next/image";

export function PageIntro({ title, description, artwork, children, tone = "teal" }) {
  return (
    <header className={artwork ? "interior-intro has-art" : "interior-intro"} data-tone={tone}>
      <div className="interior-copy">
        <h1>{title}</h1>
        <p>{description}</p>
        {children && <div className="interior-actions">{children}</div>}
      </div>
      {artwork && (
        <figure className="interior-art" data-subject={artwork.subject}>
          <Image src={artwork.image} alt={artwork.alt} fill sizes="(max-width: 700px) 92vw, 48vw" />
          <figcaption>
            <a href={artwork.source} target="_blank" rel="noreferrer">{artwork.credit}</a>
          </figcaption>
        </figure>
      )}
    </header>
  );
}
