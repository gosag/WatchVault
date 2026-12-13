# WatchVault

> Discover what's playing, build your personal watchlist, and let AI pick your next movie.

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

WatchVault is a movie discovery app for browsing currently playing films, keeping a personal watchlist, and getting AI-powered recommendations based on the movies in your watchlist.

## Screenshots

| Home | AI recommendation |
| --- | --- |
| ![WatchVault home screen](./WatchVault/client/AppScrenshoots/Home.png) | ![WatchVault AI Recommendation ](./WatchVault/client/AppScrenshoots/AiRecommendation.png) |

| Movie details | Mobile |
| --- | --- |
| ![WatchVault Details](./WatchVault/client/AppScrenshoots/Details.png) | ![WatchVault on mobile](./WatchVault/client/AppScrenshoots/Mobile.jpeg) |

## Contents

- [Getting started](#getting-started)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Quick start with Docker](#quick-start-with-docker)
- [Run locally without Docker](#run-locally-without-docker)
- [Environment variables](#environment-variables)
- [API overview](#api-overview)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Security and deployment notes](#security-and-deployment-notes)

## Getting started

Clone the repository and enter its root directory:

```bash
git clone https://github.com/gosag/WatchVault.git
cd WatchVault
```

The app and `docker-compose.yaml` are in the nested `WatchVault/` directory. Follow the setup instructions below from the repository root unless a step says otherwise; run Docker Compose commands from `WatchVault/`.

## Features

- Browse currently playing movies with infinite scroll
- Search the movies currently loaded in the app
- View movie details, including ratings, release dates, and descriptions
- Create an account and sign in
- Save movies to a personal watchlist
- Get movie recommendations generated from your watchlist with Google Gemini
- Switch between light and dark themes

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose (stores users and watchlists) |
| Movie data | [The Movie Database (TMDB)](https://www.themoviedb.org/) |
| AI recommendations | Google Gemini |
| Containers | Docker and Docker Compose |

## Quick start with Docker

Docker Compose builds the frontend and backend images, then starts the frontend, API, and MongoDB containers together. This is the recommended way to run the full app.

**Prerequisites:** [Docker](https://docs.docker.com/get-docker/) with Docker Compose v2 (the `docker compose` command).

### 1. Add your credentials

The app can start without these values, but sign-in needs `SECRET_KEY`, and AI recommendations need a Gemini API key. The frontend also needs `VITE_API_URL` for AI requests.

Create a `.env` file next to `docker-compose.yaml`:

```env
SECRET_KEY=replace-with-a-long-random-secret
GEMINI_API_KEY=your-gemini-api-key
VITE_API_URL=http://localhost:5000
```

> [!TIP]
> Generate a strong secret with `openssl rand -hex 32`.

`GEMINI_API_KEY2` and `GEMINI_API_KEY3` can also be set if you use additional keys. Keep this file private and never commit it.

### 2. Configure the frontend and backend

Run the following commands from the `WatchVault` directory, where `docker-compose.yaml` is located. In `docker-compose.yaml`, replace the frontend's `build: ./client` with the `build` block below, then add the listed variables to the `server` service's `environment`. Keep the existing MongoDB connection string.

```yaml
services:
  server:
    environment:
      - MONGO_URI=mongodb://database:27017/watchvault
      - SECRET_KEY=${SECRET_KEY}
      - GEMINI_API_KEY=${GEMINI_API_KEY:-}
      - GEMINI_API_KEY2=${GEMINI_API_KEY2:-}
      - GEMINI_API_KEY3=${GEMINI_API_KEY3:-}
  frontend:
    build:
      context: ./client
      args:
        VITE_API_URL: ${VITE_API_URL:-http://localhost:5000}
```

### 3. Build and start

Run these commands from the `WatchVault` directory:

```bash
docker compose up --build
```

To run in the background instead, add `-d`:

```bash
docker compose up --build -d
```

### 4. Open the app

| Service | URL |
| --- | --- |
| Frontend | <http://localhost:5173> |
| Backend API | <http://localhost:5000> |
| Health check | <http://localhost:5000/health> |
| MongoDB | `localhost:27018` on your machine (mapped to `27017` inside the container) |

### Useful commands

| Task | Command |
| --- | --- |
| Build images without starting | `docker compose build` |
| Start in the background | `docker compose up --build -d` |
| Check service status | `docker compose ps` |
| Follow logs | `docker compose logs -f` |
| Stop containers (keeps data) | `docker compose down` |
| Stop containers **and delete data** | `docker compose down -v` |

> [!WARNING]
> MongoDB data is stored in the `mongo_data` Docker volume and survives `docker compose down`. Running `docker compose down -v` **permanently deletes** the database, including all accounts and watchlists.

### Building images individually

From the repository root:

```bash
docker build --build-arg VITE_API_URL=http://localhost:5000 -t watchvault-frontend ./WatchVault/client
docker build -t watchvault-server ./WatchVault/server
```

Individual images do not include MongoDB or connect the services, so use Compose to run the complete app.

## Run locally without Docker

### Requirements

- Node.js 22 or later
- MongoDB (local install or the Compose `database` service)
- A Gemini API key (only needed for AI recommendations)

### 1. Start MongoDB

Start a local MongoDB instance, or run only the database from Docker Compose:

```bash
cd WatchVault
docker compose up -d database
```

> [!NOTE]
> The Compose database is published on port **27018**, not 27017. If you use it, set `MONGO_URI` to `mongodb://localhost:27018/watchvault`.

### 2. Configure and start the backend

Create a `.env` file in `WatchVault/server`:

```env
MONGO_URI=mongodb://localhost:27017/watchvault
SECRET_KEY=replace-with-a-long-random-secret
GEMINI_API_KEY=your-gemini-api-key
```

`GEMINI_API_KEY` is optional unless you want AI recommendations. `GEMINI_API_KEY2` and `GEMINI_API_KEY3` are optional additional keys.

Install dependencies and start the API:

```bash
cd WatchVault/server
npm ci
npm run dev
```

The API runs on <http://localhost:5000>.

### 3. Start the frontend

In a second terminal, from the repository root, create `WatchVault/client/.env` with:

```env
VITE_API_URL=http://localhost:5000
```

Then install dependencies and start the frontend:

```bash
cd WatchVault/client
npm ci
npm run dev
```

Open the URL Vite prints in the terminal, typically <http://localhost:5173>. The shared API client defaults to `http://localhost:5000`, but AI requests require `VITE_API_URL` to be set. For a different backend, set it to that backend's URL.

## Environment variables

| Variable | Used by | Required | Description |
| --- | --- | --- | --- |
| `MONGO_URI` | Server | Yes (local runs; Compose supplies it) | MongoDB connection string |
| `SECRET_KEY` | Server | Yes, for sign-in | Secret used to sign authentication tokens |
| `GEMINI_API_KEY` | Server | No | Enables AI recommendations |
| `GEMINI_API_KEY2`, `GEMINI_API_KEY3` | Server | No | Additional Gemini keys |
| `VITE_API_URL` | Client | Required for AI recommendations | Backend URL. Set in `WatchVault/client/.env` for local development and pass it as a build argument for Docker; other API calls default to `http://localhost:5000`. |

## API overview

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register an account | Public |
| `POST` | `/api/auth/login` | Sign in | Public |
| `GET` | `/api/movies/get` | Get the signed-in user's watchlist | Bearer token |
| `POST` | `/api/movies/add` | Add a movie to the watchlist | Bearer token |
| `DELETE` | `/api/movies/delete/:id` | Remove a movie from the watchlist | Bearer token |
| `POST` | `/api/ai/recommend` | Get AI movie recommendations | n/a |
| `POST` | `/api/ai/recommend/more` | Request more recommendations | n/a |
| `GET` | `/health` | Check API health | Public |

Authenticated requests send the token in the `Authorization` header:

```http
Authorization: Bearer <access-token>
```

The frontend stores the access token after sign-in and attaches it to authenticated requests automatically.

## Project structure

```text
.
└── WatchVault/
    ├── client/               # React + TypeScript + Vite frontend
    ├── server/               # Node.js + Express API
    └── docker-compose.yaml   # Frontend, API, and MongoDB services
```

## Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| Registration or login fails | `SECRET_KEY` is missing, or it was not added to the `server` service's `environment` in `docker-compose.yaml`. |
| AI recommendations are unavailable | Check that `GEMINI_API_KEY` is set for the backend and `VITE_API_URL` points to it. For Docker, rebuild after setting the frontend build argument; for local development, set it in `WatchVault/client/.env`. |
| "Port already in use" | Another process is using 5173, 5000, or 27018. Stop it, or change the left-hand side of the port mapping in `docker-compose.yaml`. |
| Frontend cannot reach the API | Check that the backend is running (`/health`), then verify `VITE_API_URL` and the backend CORS settings. |
| Accounts or watchlists disappeared | The `mongo_data` volume was removed, usually by `docker compose down -v`. |

## Security and deployment notes

- The home feed requests movie data directly from TMDB. The current TMDB API key is embedded in the frontend source and is visible to users; treat it as public, use a key intended for client-side use, and review TMDB's terms before deploying.
- Gemini requests go through the backend, so Gemini keys stay on the server and are never sent to the browser.
- Recommendations are generated from movies in the watchlist. The app does not collect separate personal movie ratings, so it infers preferences mainly from the watchlist.
- Keep secrets such as `SECRET_KEY` and Gemini API keys out of source control, and make sure `.env` files are listed in `.gitignore`.
- For a public deployment, configure the frontend API URL and the backend CORS settings for your deployment domains.
