import { useState } from "react";

export default function SnippetCard({ snippet, onStar, onEdit, onDelete }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("Couldn't copy automatically. Select the command and copy it by hand.");
    }
  }

  return (
    <article className="card">
      <header className="card-head">
        <div>
          <h3>{snippet.title}</h3>
          <span className="lang">{snippet.language}</span>
        </div>
        <button
          className={`star ${snippet.starred ? "on" : ""}`}
          onClick={() => onStar(snippet)}
          aria-pressed={snippet.starred}
          aria-label={snippet.starred ? "Remove star" : "Star snippet"}
          title={snippet.starred ? "Remove star" : "Star snippet"}
        >
          {snippet.starred ? "★" : "☆"}
        </button>
      </header>

      <div className="code-wrap">
        <pre className="code"><code>{snippet.command}</code></pre>
        <button className="copy" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
      </div>

      {snippet.description && <p className="notes">{snippet.description}</p>}

      <footer className="card-foot">
        <div className="tags">
          {snippet.tags.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
        <div className="card-actions">
          <button className="link" onClick={() => onEdit(snippet)}>Edit</button>
          <button className="link danger" onClick={() => onDelete(snippet)}>Delete</button>
        </div>
      </footer>
    </article>
  );
}
