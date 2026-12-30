# Y2BVERSE — Project Foundation

**Document:** 01 — Project Foundation  
**Version:** 0.1  
**Status:** Completed

## 1. Project Overview

Y2BVERSE is an AI-powered video reverse-engineering platform. Its goal is to help users understand how videos are constructed and eventually generate detailed recreation blueprints.

Phase 1 focuses only on project foundation and YouTube video metadata integration. AI analysis is outside this phase.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + JavaScript |
| Backend | Node.js + Express |
| Database | MySQL |
| ORM | Sequelize |
| External integration | YouTube Data API v3 |
| Communication | REST API |

## 3. Architecture

Y2BVERSE uses a **Modular Monolith Architecture**.

The application has one backend application, organized into independent modules with clearly separated responsibilities.

The frontend and backend are maintained in separate directories.

### Frontend

Responsible for:
- Displaying the application interface.
- Accepting YouTube URLs.
- Showing video metadata.
- Displaying the YouTube embedded player.
- Communicating with the backend.

### Backend

Responsible for:
- Processing incoming requests.
- Validating YouTube URLs.
- Extracting YouTube video IDs.
- Retrieving video metadata.
- Checking for existing videos.
- Saving and retrieving video records.
- Managing database communication.

### Database

MySQL stores video metadata and other application records as the project develops.

Sequelize is used as the ORM.

### External Integration

YouTube Data API v3 provides available video metadata.

API credentials must remain on the backend and must never be exposed in frontend code.

## 4. Project Structure

```text
y2bverse/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── App.jsx
│
├── backend/
│   └── src/
│       ├── config/
│       ├── modules/
│       │   └── videos/
│       ├── middleware/
│       ├── app.js
│       └── server.js
│
├── DOCS/
└── README.md
```

## 5. Architectural Decisions

1. Use a modular monolith instead of microservices.
2. Keep frontend and backend separate.
3. Use JavaScript for the React application.
4. Use Node.js and Express for backend development.
5. Use MySQL with Sequelize.
6. Keep external API credentials on the backend.
7. Separate routes, controllers, services, validators, and models.
8. Avoid introducing unnecessary infrastructure during the MVP.

## 6. Phase 1 Scope

Phase 1 will establish:
- Project foundation.
- Database connection.
- YouTube URL validation.
- YouTube metadata retrieval.
- Duplicate video detection and reuse.
- Backend API.
- Frontend integration and testing.

AI processing, video frame extraction, transcription, embeddings, and RAG are reserved for later phases.

## 7. Completion Status

- [x] Project folder structure created.
- [x] Technology stack selected.
- [x] Modular monolith architecture selected.
- [x] Frontend/backend separation established.
- [x] Initial project structure documented.
- [ ] Database design — Phase 1, Step 02.
