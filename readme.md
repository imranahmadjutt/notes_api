# Notes API

A simple Notes API built with Node.js and Express.  
Stores data in a JSON file (`notes.json`) — beginner friendly, no database required.

## Features
- Create, read, update, delete notes (CRUD)
- File-based storage (`notes.json`)
- Clean, commented code — easy to extend
- Perfect for GitHub portfolio

## Endpoints
- `GET /notes` — list all notes
- `GET /notes/:id` — get a note by id
- `POST /notes` — create a note (body: `{ "title": "...", "body": "..." }`)
- `PUT /notes/:id` — update note (body: `{ "title": "...", "body": "..." }`)
- `DELETE /notes/:id` — delete note

## Setup

1. Clone the repo:
```bash
git clone <your-repo-url>
cd notes-api
