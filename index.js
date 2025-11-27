/**
 * Notes API (file-based storage)
 * - GET /notes         -> list notes
 * - GET /notes/:id     -> get single note
 * - POST /notes        -> create note (body: { title, body })
 * - PUT /notes/:id     -> update note (body: { title, body })
 * - DELETE /notes/:id  -> delete note
 *
 * Data is persisted to notes.json in the project folder.
 */

const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const DATA_FILE = path.join(__dirname, 'notes.json');
const PORT = process.env.PORT || 3000;

app.use(express.json()); // parse application/json

// Helper: read notes.json and return JS array
async function readNotesFile() {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(content || '[]');
  } catch (err) {
    // If file not found, return empty array
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

// Helper: write notes array to notes.json
async function writeNotesFile(notes) {
  await fs.writeFile(DATA_FILE, JSON.stringify(notes, null, 2), 'utf8');
}

// GET / -> friendly message
app.get('/', (req, res) => {
  res.send('Notes API is running. See /notes endpoint.');
});

/**
 * GET /notes
 * Returns list of notes
 */
app.get('/notes', async (req, res) => {
  try {
    const notes = await readNotesFile();
    res.json(notes);
  } catch (err) {
    console.error('Error reading notes:', err);
    res.status(500).json({ error: 'Could not read notes' });
  }
});

/**
 * GET /notes/:id
 * Return single note by id
 */
app.get('/notes/:id', async (req, res) => {
  try {
    const notes = await readNotesFile();
    const note = notes.find(n => n.id === req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json(note);
  } catch (err) {
    console.error('Error reading note:', err);
    res.status(500).json({ error: 'Could not read note' });
  }
});

/**
 * POST /notes
 * Create a new note
 * Body: { title: string, body: string }
 */
app.post('/notes', async (req, res) => {
  try {
    const { title, body } = req.body;
    if (!title || !body) {
      return res.status(400).json({ error: 'title and body are required' });
    }

    const notes = await readNotesFile();
    const newNote = {
      id: uuidv4(),
      title,
      body,
      createdAt: new Date().toISOString()
    };

    notes.push(newNote);
    await writeNotesFile(notes);

    res.status(201).json(newNote);
  } catch (err) {
    console.error('Error creating note:', err);
    res.status(500).json({ error: 'Could not create note' });
  }
});

/**
 * PUT /notes/:id
 * Update an existing note
 * Body: { title?: string, body?: string }
 */
app.put('/notes/:id', async (req, res) => {
  try {
    const { title, body } = req.body;
    const notes = await readNotesFile();
    const idx = notes.findIndex(n => n.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Note not found' });

    // Update fields if provided
    if (title) notes[idx].title = title;
    if (body) notes[idx].body = body;
    notes[idx].updatedAt = new Date().toISOString();

    await writeNotesFile(notes);
    res.json(notes[idx]);
  } catch (err) {
    console.error('Error updating note:', err);
    res.status(500).json({ error: 'Could not update note' });
  }
});

/**
 * DELETE /notes/:id
 * Delete a note
 */
app.delete('/notes/:id', async (req, res) => {
  try {
    const notes = await readNotesFile();
    const filtered = notes.filter(n => n.id !== req.params.id);
    if (notes.length === filtered.length) {
      return res.status(404).json({ error: 'Note not found' });
    }
    await writeNotesFile(filtered);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    console.error('Error deleting note:', err);
    res.status(500).json({ error: 'Could not delete note' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Notes API running at http://localhost:${PORT}`);
});
