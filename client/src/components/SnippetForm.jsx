import { useState } from "react";

const SUGGESTIONS = ["macOS", "Terminal", "Git", "Docker", "Linux", "Python", "JavaScript", "Node", "SQL", "Other"];

export default function SnippetForm({ initial, onSave, onCancel }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [language, setLanguage] = useState(initial?.language ?? "");
  const [command, setCommand] = useState(initial?.command ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !command.trim()) {
      setError("Add a title and a command.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({
        title,
        language,
        command,
        description,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form className="modal" onSubmit={handleSubmit} aria-label={initial ? "Edit snippet" : "New snippet"}>
        <h2>{initial ? "Edit snippet" : "New snippet"}</h2>

        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Open an app blocked by macOS" maxLength={120} autoFocus />
        </label>

        <label>
          Language or tool
          <input value={language} onChange={(e) => setLanguage(e.target.value)} list="language-options" placeholder="macOS" maxLength={40} />
          <datalist id="language-options">
            {SUGGESTIONS.map((s) => <option key={s} value={s} />)}
          </datalist>
        </label>

        <label>
          Command
          <textarea className="mono" value={command} onChange={(e) => setCommand(e.target.value)} rows={5} placeholder="xattr -cr /Applications/MyApp.app" maxLength={5000} />
        </label>

        <label>
          Notes (optional)
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Run this once after installing" maxLength={500} />
        </label>

        <label>
          Tags (separate with commas)
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="permissions, install" />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save snippet"}
          </button>
        </div>
      </form>
    </div>
  );
}
