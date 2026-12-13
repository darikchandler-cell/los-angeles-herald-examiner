import { Fragment } from 'react';
import { Link, useParams } from 'react-router';
import { TopBar, Masthead, Footer } from '@/components/Chrome';
import { StoryCard, DoubleRule } from '@/components/StoryCard';
import { ShareRow } from '@/components/Extras';
import { getArticle, ARTICLES, imageFor, formatStamp } from '@/data/articles';
import { Byline } from '@/components/Byline';

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const article = id ? getArticle(id) : undefined;

  if (!article) {
    return (
      <div className="grain min-h-screen bg-cream">
        <TopBar />
        <Masthead slim />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-display text-4xl uppercase tracking-wide text-dusk">
            Story Not Found
          </h1>
          <p className="mt-4 font-serif italic text-plum/80">
            The article you're looking for isn't in today's edition.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block border-2 border-dusk bg-terra px-6 py-2 text-sm font-bold uppercase tracking-widest text-cream shadow-[4px_4px_0_0_#2b1a26] hover:-translate-y-0.5"
          >
            Return to Front Page
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const img = imageFor(article);
  const related = ARTICLES.filter(
    (a) => a.id !== article.id && a.section === article.section
  ).slice(0, 3);
  const more = related.length
    ? related
    : ARTICLES.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <div className="grain min-h-screen bg-cream text-dusk">
      <TopBar />
      <Masthead slim />

      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-[0.3em] text-terra">
          {article.neighborhood
            ? `${article.section} · ${article.neighborhood}`
            : article.section}
        </p>
        <h1 className="text-center font-display text-3xl uppercase leading-[1.02] tracking-tight text-dusk sm:text-5xl">
          {article.headline}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-center font-serif text-lg italic leading-relaxed text-plum/80 sm:text-xl">
          {article.dek}
        </p>
        <div className="mt-6 border-y-2 border-terra/60 py-3 text-center text-xs uppercase tracking-widest text-plum/70">
          <Byline byline={article.byline} /> — {article.dateline} —{' '}
          {article.readMinutes} min read
        </div>
        <p className="mt-2 text-center text-[11px] uppercase tracking-widest text-plum/50">
          Published {formatStamp(article.publishedAt)}
          {article.updatedAt && <> · Updated {formatStamp(article.updatedAt)}</>}
        </p>
        <ShareRow />

        {img && (
          <figure className="mx-auto mb-8 mt-8 max-w-2xl">
            <div className="border-4 border-dusk bg-sand p-1.5 shadow-[6px_6px_0_0_#bc4b51]">
              <img
                src={img}
                alt={article.heroCaption ?? article.headline}
                className="h-56 w-full object-cover sm:h-80"
              />
            </div>
            {article.heroCaption && (
              <figcaption className="mt-2 text-center font-serif text-sm italic leading-snug text-plum/70">
                {article.heroCaption}
              </figcaption>
            )}
          </figure>
        )}

        <article className="font-serif text-lg leading-[1.8] text-dusk">
          {article.body.map((para, i) => (
            <Fragment key={i}>
              {article.subheads
                ?.filter((s) => s.before === i)
                .map((s) => (
                  <h2
                    key={s.text}
                    className="mt-10 border-t border-terra/40 pt-6 font-display text-xl uppercase tracking-[0.14em] text-terra"
                  >
                    {s.text}
                  </h2>
                ))}
              <p className={i === 0 ? 'first-para' : 'mt-6'}>
                <RichText text={para} />
              </p>
              {article.figures
                ?.filter((f) => f.after === i)
                .map((f) => (
                  <figure key={f.src} className="my-8">
                    <div className="border-4 border-dusk bg-sand p-1.5 shadow-[6px_6px_0_0_#bc4b51]">
                      <img
                        src={f.src}
                        alt={f.alt}
                        className="max-h-[28rem] w-full object-cover"
                      />
                    </div>
                    <figcaption className="mt-2 text-center font-serif text-sm italic leading-snug text-plum/70">
                      {f.caption}
                    </figcaption>
                  </figure>
                ))}
            </Fragment>
          ))}
        </article>

        <DoubleRule />

        <section className="py-6">
          <h2 className="mb-1 border-b-4 border-double border-terra pb-1.5 text-center font-display text-xl uppercase tracking-[0.15em] text-dusk">
            Related Coverage
          </h2>
          <div className="grid gap-6 pt-4 sm:grid-cols-3">
            {more.map((a, i) => (
              <StoryCard key={a.id} article={a} showDek={false} showImage={i === 0} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

/** Italicizes *titles* and turns [label](/path) into links. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const [, label, href] = link;
          if (href.startsWith('/')) {
            return (
              <Link
                key={i}
                to={href}
                className="underline decoration-terra/70 underline-offset-2 hover:text-terra"
              >
                {label}
              </Link>
            );
          }
          return (
            <a
              key={i}
              href={href}
              className="underline decoration-terra/70 underline-offset-2 hover:text-terra"
            >
              {label}
            </a>
          );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return <em key={i}>{part.slice(1, -1)}</em>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}
