import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { ReadingProgress } from "@/components/writeups/ReadingProgress";
import { TableOfContents } from "@/components/writeups/TableOfContents";
import { mdxComponents } from "@/components/writeups/mdx-components";
import {
  getAdjacentWriteups,
  getRelatedWriteups,
  type WriteupDocument,
} from "@/lib/writeups";
import { bloodMoonCodeTheme } from "@/lib/shiki-theme";
import { formatLongDate } from "@/lib/utils";

interface WriteupArticleProps {
  writeup: WriteupDocument;
}

export async function WriteupArticle({ writeup }: WriteupArticleProps) {
  const related = getRelatedWriteups(writeup, 3);
  const { previous, next } = getAdjacentWriteups(writeup.slug);

  return (
    <>
      <ReadingProgress />

      <article className="writeup-shell relative overflow-hidden pb-24 pt-[calc(var(--nav-height)+2.5rem)] sm:pb-32 sm:pt-[calc(var(--nav-height)+4rem)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-24 h-[30rem] w-[30rem] rounded-full bg-blood/[0.07] blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="bg-dots pointer-events-none absolute right-0 top-0 h-64 w-64 opacity-20 [mask-image:linear-gradient(to_bottom_left,black,transparent)]"
        />

        <div className="container-shell relative">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#8d8d8d]"
          >
            <Link href="/writeups" className="transition-colors hover:text-white">
              Writeups
            </Link>
            <span aria-hidden="true" className="text-[#555]">
              /
            </span>
            <span className="text-[#c9a3a3]">{writeup.category}</span>
            <span aria-hidden="true" className="text-[#555]">
              /
            </span>
            <span className="max-w-[16rem] truncate text-[#9a9a9a] sm:max-w-sm" aria-current="page">
              {writeup.title}
            </span>
          </nav>

          <header className="mt-8 max-w-[56rem]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.64rem] font-medium uppercase tracking-[0.16em]">
              <span className="border border-[#4a1c1c] bg-[#120707] px-2.5 py-1 text-[#ffb3b3]">
                {writeup.category}
              </span>
              <span className="text-[#a8a8a8]">{writeup.difficulty}</span>
              <span aria-hidden="true" className="text-[#555]">
                /
              </span>
              <span className="text-[#a8a8a8]">{writeup.competition}</span>
            </div>

            <h1 className="mt-5 font-display text-[clamp(2.9rem,7.6vw,6.2rem)] leading-[0.86] tracking-[0.008em] text-ink">
              {writeup.title}
            </h1>

            <p className="mt-5 max-w-[46rem] font-sans text-[1.05rem] leading-[1.8] tracking-[-0.008em] text-[#b9b9b9] sm:text-[1.15rem]">
              {writeup.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-line pt-5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-[#8f8f8f]">
              <span>
                By <span className="text-[#ededed]">{writeup.author}</span>
              </span>
              <span>
                <time dateTime={writeup.date}>{formatLongDate(writeup.date)}</time>
              </span>
              <span>{writeup.readingTime} min read</span>
            </div>

            {writeup.tags.length > 0 ? (
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2" aria-label="Tags">
                {writeup.tags.map((tag) => (
                  <li key={tag} className="topic-tag">
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          <div className="mt-12 grid gap-10 xl:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] xl:gap-16">
            <aside className="hidden xl:block" aria-label="Article navigation">
              <TableOfContents headings={writeup.headings} mode="desktop" />
            </aside>

            <div className="min-w-0 max-w-[49rem]">
              <div className="mb-9 xl:hidden">
                <TableOfContents headings={writeup.headings} mode="mobile" />
              </div>

              <div id="writeup-article" className="writeup-body">
                <MDXRemote
                  source={writeup.content}
                  components={mdxComponents}
                  options={{
                    mdxOptions: {
                      remarkPlugins: [remarkGfm],
                      rehypePlugins: [
                        rehypeSlug,
                        [
                          rehypePrettyCode,
                          {
                            theme: bloodMoonCodeTheme,
                            keepBackground: false,
                            defaultLang: "text",
                          },
                        ],
                      ],
                    },
                  }}
                />
              </div>

              <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#7f7f7f]">
                  End of writeup / {writeup.competition}
                </p>
                <Link href="/writeups" className="link-arrow">
                  Back to the archive
                  <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <nav aria-label="Adjacent writeups" className="mt-16 sm:mt-20">
            <div className="grid gap-4 md:grid-cols-2">
              {previous ? (
                <Link
                  href={`/writeups/${previous.slug}`}
                  className="group flex h-full flex-col justify-between gap-5 border border-line bg-[#060606] p-5 transition-colors hover:border-[#5a2020] sm:p-6"
                >
                  <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-[#c9a3a3]">
                    <ArrowLeft
                      size={14}
                      strokeWidth={1.7}
                      className="transition-transform group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                    Previous writeup
                  </span>
                  <span>
                    <span className="block font-sans text-[1.15rem] font-medium leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-crimson">
                      {previous.title}
                    </span>
                    <span className="mt-1.5 block font-mono text-[0.6rem] uppercase tracking-[0.13em] text-[#7f7f7f]">
                      {previous.category} / {previous.competition}
                    </span>
                  </span>
                </Link>
              ) : (
                <div className="hidden border border-dashed border-[#1f1f1f] p-5 sm:p-6 md:block" aria-hidden="true">
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#555]">
                    Start of the archive
                  </span>
                </div>
              )}

              {next ? (
                <Link
                  href={`/writeups/${next.slug}`}
                  className="group flex h-full flex-col justify-between gap-5 border border-line bg-[#060606] p-5 text-right transition-colors hover:border-[#5a2020] sm:p-6"
                >
                  <span className="inline-flex items-center justify-end gap-2 font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-[#c9a3a3]">
                    Next writeup
                    <ArrowRight
                      size={14}
                      strokeWidth={1.7}
                      className="transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span>
                    <span className="block font-sans text-[1.15rem] font-medium leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-crimson">
                      {next.title}
                    </span>
                    <span className="mt-1.5 block font-mono text-[0.6rem] uppercase tracking-[0.13em] text-[#7f7f7f]">
                      {next.category} / {next.competition}
                    </span>
                  </span>
                </Link>
              ) : (
                <div className="hidden border border-dashed border-[#1f1f1f] p-5 sm:p-6 md:block" aria-hidden="true">
                  <span className="block text-right font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#555]">
                    Latest in the archive
                  </span>
                </div>
              )}
            </div>
          </nav>

          {related.length > 0 ? (
            <section aria-labelledby="related-heading" className="mt-16 sm:mt-20">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="mono-label text-[#c9a3a3]">Keep reading</p>
                  <h2
                    id="related-heading"
                    className="mt-2 font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-[0.9] tracking-[0.01em] text-ink"
                  >
                    Related writeups<span className="text-crimson">.</span>
                  </h2>
                </div>
                <Link href="/writeups" className="link-arrow">
                  All writeups
                  <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-7">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/writeups/${item.slug}`}
                    className="archive-row group px-1 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8 md:px-4"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[0.6rem] font-medium uppercase tracking-[0.14em] text-[#e2b9b9]">
                        {item.category} / {item.competition}
                      </div>
                      <h3 className="archive-row__title mt-2 font-sans text-[1.25rem] font-medium leading-snug tracking-[-0.025em] text-ink sm:text-[1.4rem]">
                        {item.title}
                      </h3>
                      <p className="mt-2 max-w-[42rem] text-[0.9rem] leading-[1.75] text-[#9f9f9f]">
                        {item.description}
                      </p>
                    </div>
                    <div className="hidden h-10 w-10 items-center justify-center border border-[#352020] text-[#c4c4c4] transition-colors group-hover:border-crimson group-hover:bg-blood group-hover:text-white md:flex">
                      <ArrowUpRight size={17} strokeWidth={1.6} aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </article>
    </>
  );
}
