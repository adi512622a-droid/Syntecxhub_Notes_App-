import { useState, useEffect } from 'react';
import './App.css';

const CATEGORIES = ['General', 'Work', 'Study', 'Personal'];

function App() {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('syntecxhub_notes');
    return saved ? JSON.parse(saved) : [];
  });
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [filterCategory, setFilterCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    localStorage.setItem('syntecxhub_notes', JSON.stringify(notes));
  }, [notes]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;

    if (editId) {
      setNotes(
        notes.map((n) =>
          n.id === editId
            ? {
                ...n,
                title: title.trim() || 'Untitled Note',
                content: content.trim(),
                category,
                updatedAt: new Date().toLocaleString(),
              }
            : n
        )
      );
      setEditId(null);
    } else {
      const newNote = {
        id: Date.now(),
        title: title.trim() || 'Untitled Note',
        content: content.trim(),
        category,
        pinned: false,
        updatedAt: new Date().toLocaleString(),
      };
      setNotes([newNote, ...notes]);
    }
    setTitle('');
    setContent('');
    setCategory('General');
  };

  const handleEdit = (note) => {
    setEditId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category || 'General');
  };

  const handleDelete = (id) => {
    setNotes(notes.filter((n) => n.id !== id));
    if (editId === id) {
      setEditId(null);
      setTitle('');
      setContent('');
      setCategory('General');
    }
  };

  const handleTogglePin = (id) => {
    setNotes(
      notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  };

  const handleClearAll = () => {
    if (notes.length === 0) return;
    setNotes([]);
    setEditId(null);
    setTitle('');
    setContent('');
  };

  const filteredNotes = notes
    .filter((n) => {
      const matchesCategory =
        filterCategory === 'All' || (n.category || 'General') === filterCategory;
      const matchesSearch =
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="app">
      <header className="header">
        <h1>Syntecxhub Notes</h1>
        <div className="header-controls">
          <input
            type="text"
            className="search-input"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="filter-select"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {notes.length > 0 && (
            <button
              type="button"
              className="btn-danger"
              onClick={handleClearAll}
            >
              Clear All
            </button>
          )}
        </div>
      </header>

      <form className="note-form" onSubmit={handleSave}>
        <div className="form-row">
          <input
            type="text"
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows="4"
          placeholder="Write your note here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="form-actions">
          <button type="submit" className="btn-primary">
            {editId ? 'Update Note' : 'Add Note'}
          </button>
          {editId && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setEditId(null);
                setTitle('');
                setContent('');
                setCategory('General');
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="notes-grid">
        {filteredNotes.length === 0 ? (
          <p className="empty-msg">No notes found. Create one above!</p>
        ) : (
          filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`note-card ${note.pinned ? 'pinned' : ''}`}
            >
              <div className="card-top">
                <span className="badge">{note.category || 'General'}</span>
                <button
                  type="button"
                  className={`pin-btn ${note.pinned ? 'active' : ''}`}
                  onClick={() => handleTogglePin(note.id)}
                >
                  {note.pinned ? 'Pinned' : 'Pin'}
                </button>
              </div>
              <h3>{note.title}</h3>
              <p className="note-body">{note.content}</p>
              <div className="note-footer">
                <span className="timestamp">{note.updatedAt}</span>
                <div className="card-actions">
                  <button onClick={() => handleEdit(note)}>Edit</button>
                  <button
                    className="btn-danger"
                    onClick={() => handleDelete(note.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;