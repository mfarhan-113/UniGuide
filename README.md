# UniGuide - University and Scholarship Guide

UniGuide is a comprehensive platform that helps students find information about universities, academic programs, and scholarships. The platform features an AI-powered chatbot that provides personalized recommendations based on user preferences and qualifications.

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Quick Start](#quick-start)
6. [Environment Variables](#environment-variables)
7. [Scripts](#scripts)
8. [API Overview](#api-overview)
9. [AI/ML Model Notes](#aiml-model-notes)
10. [Troubleshooting](#troubleshooting)
11. [Contributing](#contributing)
12. [License](#license)

## Features

- **AI Chatbot**: Get personalized university recommendations
- **University Database**: Browse universities with detailed information
- **Programs Explorer**: Discover academic programs matching your career goals
- **Scholarships Finder**: Access scholarship opportunities to fund your education
- **User Accounts**: Save preferences and receive personalized recommendations

## Tech Stack

- **Frontend**: React (`react`, `react-router-dom`, `react-icons`, `react-scripts`)
- **Backend**: Node.js + Express (`express`, `cors`, `dotenv`, `sequelize`, `sqlite3`)
- **Auth/Security**: `bcryptjs`, `jsonwebtoken`
- **AI/ML**: Python service (PyTorch, Transformers) with a local model (`university_chatbot_model/`), optionally `@huggingface/inference`
- **Database**: SQLite (for development)
- **Tooling**: `concurrently` for running Node API and Python chatbot together

## Project Structure

The project follows a client-server architecture:

```
uniguide/
├── backend/                     # Express API + Python chatbot entry (dev scripts in package.json)
├── frontend/                    # React frontend application
├── university_chatbot_model/    # Local AI model artifacts (tokenizer, weights)
├── recommendations/             # Recommendation data/outputs
├── requirements.txt             # Python dependencies (project-level)
├── package.json                 # Root (minimal) JS deps used across tools
└── README.md                    # Project documentation (this file)
```

## Prerequisites

Before setting up the project, ensure you have the following installed:

- **Python**: Version 3.8 or higher
- **Node.js**: Version 14 or higher
- **npm**: Version 6 or higher

## Quick Start

1) Install Python deps (project root):

```bash
pip install -r requirements.txt
```

2) Install frontend deps:

```bash
cd frontend
npm install
```

3) Install backend deps:

```bash
cd ../backend
npm install
```

4) Run backend (Node API) and Python chatbot together (from `backend/`):

```bash
npm run dev
```

This runs `server.js` (Express) and `chatbot_server.py` (Python) concurrently.

5) In another terminal, run the React app (from `frontend/`):

```bash
npm start
```

Open http://localhost:3000 in your browser. The frontend proxies API calls to http://localhost:5000.

## Environment Variables

Create `.env` files in both `backend/` and `frontend/` as needed. Examples:

`backend/.env`

```
PORT=5000
JWT_SECRET=change_me
NODE_ENV=development
```

`frontend/.env`

```
REACT_APP_API_BASE=http://localhost:5000
```

Note: The repository `.gitignore` excludes `.env`, model files (`*.pth`, `*.safetensors`, etc.), and local databases (`*.sqlite`).

## Scripts

Key scripts by directory:

- `backend/package.json`
  - `npm run start-backend` → starts Express API (`server.js`)
  - `npm run start-python` → starts Python chatbot (`chatbot_server.py`)
  - `npm run dev` → runs both together via `concurrently`

- `frontend/package.json`
  - `npm start` → starts React dev server
  - `npm build` → production build

## API Overview

High-level endpoints (see `backend/routes/` and `backend/controllers/`):

- `GET /api/universities` — list universities
- `GET /api/programs` — list programs
- `GET /api/scholarships` — list scholarships
- `POST /api/auth/login` — user login (JWT)
- `POST /api/chatbot/query` — chatbot interaction endpoint

Database models live under `backend/models/`. Adjust Sequelize config for production databases.

## AI/ML Model Notes

- Model assets are in `university_chatbot_model/` and referenced by the Python chatbot (`backend/chatbot_server.py`).
- Large weights are ignored by Git to keep the repo light. Distribute them separately or host on a model registry.

## Troubleshooting

- If Node deps fail to install:
  - `npm cache clean --force` then `npm install`
- If Python deps fail:
  - `pip install --upgrade pip`
  - `pip install -r requirements.txt --no-cache-dir`
- Port conflicts: change `PORT` in `backend/.env` or React dev server port via `PORT=3001 npm start` (Windows: set via `set PORT=3001 && npm start`).

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit changes: `git commit -m "feat: add your feature"`
4. Push and open a PR

## License

This project is provided under the MIT License. See `LICENSE` if included, or add one before public release.

