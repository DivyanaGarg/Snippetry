import { useEffect, useMemo, useRef, useState } from "react";
import { listSnippets, createSnippet, updateSnippet, setStarred, deleteSnippet } from "./api";
import SnippetCard from "./components/SnippetCard";
import SnippetForm from "./components/SnippetForm";

const EXAMPLES = [
  {
    title: "Open an app macOS says is damaged or from an unidentified developer",
    language: "macOS",
    command: "xattr -cr /Applications/YourApp.app",
    description: "Removes the quarantine flag. Replace YourApp with the real app name.",
    tags: ["permissions", "gatekeeper"],
  },
  {
    title: "Undo the last commit but keep the changes",
    language: "Git",
    command: "git reset --soft HEAD~1",
    description: "",
    tags: ["undo"],
  },
  {
    title: "Find which process is using a port",
    language: "macOS",
    command: "lsof -i :3000",
    description: "Then stop it with kill -9 <PID>.",
    tags: ["network", "debug"],
  },
];

export default function App() {
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("All");
  const [starredOnly, setStarredOnly] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    listSnippets()
      .then(setSnippets)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Press "/" anywhere to jump to the search box.
  useEffect(() => {
    function onKey(e) {
      const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const languages = useMemo(() => {
    const counts = {};
    snippets.forEach((s) => { counts[s.language] = (counts[s.language] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
  }, [snippets]);

  const visible = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return snippets
      .filter((s) => (language === "All" || s.language === language) && (!starredOnly || s.starred))
      .filter((s) => {
        const haystack = [s.title, s.command, s.description, s.language, ...s.tags].join(" ").toLowerCase();
        return words.every((w) => haystack.includes(w));
      })
      .sort((a, b) => Number(b.starred) - Number(a.starred) || new Date(b.createdAt) - new Date(a.createdAt));
  }, [snippets, query, language, starredOnly]);

  async function handleSave(data) {
    if (editing) {
      const updated = await updateSnippet(editing._id, data);
      setSnippets((list) => list.map((s) => (s._id === updated._id ? updated : s)));
    } else {
      const created = await createSnippet(data);
      setSnippets((list) => [created, ...list]);
    }
    closeForm();
  }

  async function handleStar(snippet) {
    const next = !snippet.starred;
    // Update the screen right away, undo if the server says no.
    setSnippets((list) => list.map((s) => (s._id === snippet._id ? { ...s, starred: next } : s)));
    try {
      await setStarred(snippet._id, next);
    } catch (err) {
      setSnippets((list) => list.map((s) => (s._id === snippet._id ? { ...s, starred: snippet.starred } : s)));
      setError(err.message);
    }
  }

  async function handleDelete(snippet) {
    if (!window.confirm(`Delete "${snippet.title}"?`)) return;
    try {
      await deleteSnippet(snippet._id);
      setSnippets((list) => list.filter((s) => s._id !== snippet._id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function addExamples() {
    try {
      const created = [];
      for (const ex of EXAMPLES) created.push(await createSnippet(ex));
      setSnippets((list) => [...created.reverse(), ...list]);
    } catch (err) {
      setError(err.message);
    }
  }

  function openNew() { setEditing(null); setFormOpen(true); }
  function openEdit(s) { setEditing(s); setFormOpen(true); }
  function closeForm() { setFormOpen(false); setEditing(null); }

  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="brand">Snippetry</h1>
        <p className="tagline">Commands you'll forget, saved where you'll find them.</p>

        <nav aria-label="Filters">
          <button className={`nav-item ${language === "All" && !starredOnly ? "active" : ""}`} onClick={() => { setLanguage("All"); setStarredOnly(false); }}>
            <span>All snippets</span><span className="count">{snippets.length}</span>
          </button>
          <button className={`nav-item ${starredOnly ? "active" : ""}`} onClick={() => setStarredOnly((v) => !v)}>
            <span>Starred</span><span className="count">{snippets.filter((s) => s.starred).length}</span>
          </button>

          {languages.length > 0 && <p className="nav-title">Languages</p>}
          {languages.map(([name, count]) => (
            <button key={name} className={`nav-item ${language === name ? "active" : ""}`} onClick={() => setLanguage(language === name ? "All" : name)}>
              <span>{name}</span><span className="count">{count}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="main">
        <div className="toolbar">
          <input
            ref={searchRef}
            className="search"
            type="search"
            placeholder='Search commands, titles, tags. Press "/" to focus.'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search snippets"
          />
          <button className="btn btn-primary" onClick={openNew}>New snippet</button>
        </div>

        {error && (
          <div className="banner" role="alert">
            <span>{error}</span>
            <button className="link" onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        {loading ? (
          <p className="state">Loading your snippets...</p>
        ) : snippets.length === 0 ? (
          <div className="state empty">
            <h2>No snippets yet</h2>
            <p>Save the next command you have to Google, and it will be here the time after.</p>
            <div className="empty-actions">
              <button className="btn btn-primary" onClick={openNew}>Add your first snippet</button>
              <button className="btn" onClick={addExamples}>Add 3 examples</button>
            </div>
          </div>
        ) : visible.length === 0 ? (
          <p className="state">Nothing matches that search. Try fewer words or clear the filters.</p>
        ) : (
          <div className="list">
            {visible.map((s) => (
              <SnippetCard key={s._id} snippet={s} onStar={handleStar} onEdit={openEdit} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>

      {formOpen && <SnippetForm initial={editing} onSave={handleSave} onCancel={closeForm} />}
    </div>
  );
}
