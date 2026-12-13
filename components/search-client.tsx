"use client";

import { useEffect, useMemo, useState } from "react";
import MiniSearch from "minisearch";
import { useSearchParams } from "next/navigation";
import { findByReference } from "@/lib/references";
import type { SearchDoc } from "@/lib/types";

const groups = [
  ["verse", "Verses"],
  ["chapter", "Chapters"],
  ["glossary", "Glossary"],
  ["book", "Books"],
  ["front", "Pages"],
  ["appendix", "Appendix"],
  ["video", "Videos"],
] as const;

export function SearchClient() {
  const params = useSearchParams();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [mini, setMini] = useState<MiniSearch<SearchDoc> | null>(null);

  useEffect(() => {
    let cancel = false;
    fetch("/search-index.json")
      .then((response) => response.json())
      .then((data: SearchDoc[]) => {
        if (cancel) return;
        const index = new MiniSearch<SearchDoc>({
          idField: "id",
          fields: ["title", "text", "ref"],
          storeFields: ["id", "kind", "title", "text", "ref", "url"],
          searchOptions: { prefix: true, combineWith: "AND" },
        });
        index.addAll(data);
        setDocs(data);
        setMini(index);
      })
      .catch(() => {
        if (!cancel) setDocs([]);
      });
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    setQuery(initial);
  }, [initial]);

  const results = useMemo(() => {
    if (!docs || !mini) return null;
    const q = query.trim();
    if (!q) return { references: [] as SearchDoc[], text: [] as SearchDoc[] };
    const references = findByReference(docs, q) ?? [];
    const seen = new Set(references.map((doc) => doc.id));
    let found = mini.search(q, { prefix: true, combineWith: "AND" });
    if (found.length === 0 && q.includes(" ")) found = mini.search(q, { prefix: true, combineWith: "OR" });
    const text = found
      .map((hit) => docs.find((doc) => doc.id === hit.id))
      .filter((doc): doc is SearchDoc => Boolean(doc) && !seen.has(doc!.id));
    return { references, text };
  }, [docs, mini, query]);

  return (
    <div>
      <form className="search-form" action="/search">
        <label>
          Search
          <input
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Reference, words, or topic"
          />
        </label>
        <button className="btn" type="submit">
          Search
        </button>
      </form>
      <p className="muted">3:25a · I 3:7 · IV P:8 · step 12</p>
      <p>
        <a href="/topics">Topics</a>
      </p>
      {docs === null ? <p>Loading the index.</p> : null}
      {results && query.trim() && results.references.length === 0 && results.text.length === 0 ? (
        <p>Nothing matches.</p>
      ) : null}
      {results && results.references.length > 0 ? (
        <section className="group">
          <h2>References</h2>
          <ResultList docs={results.references} />
        </section>
      ) : null}
      {results
        ? groups.map(([kind, label]) => {
            const items = results.text.filter((doc) => doc.kind === kind).slice(0, 40);
            if (items.length === 0) return null;
            return (
              <section className="group" key={kind}>
                <h2>{label}</h2>
                <ResultList docs={items} />
              </section>
            );
          })
        : null}
    </div>
  );
}

function ResultList({ docs }: { docs: SearchDoc[] }) {
  return (
    <div>
      {docs.map((doc) => (
        <article className="result" key={doc.id}>
          <a href={doc.url}>{doc.title}</a>
          {doc.kind === "verse" || doc.kind === "glossary" ? <p>{doc.text.slice(0, 220)}</p> : null}
        </article>
      ))}
    </div>
  );
}
