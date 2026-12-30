# How This Project Works (first-react)

## 1) What this project is
A React + Vite single-page app (SPA) for browsing movies from TMDB, with Firebase set up for auth and Firestore for user/watchlist data.

- **Frontend:** React 19 + Vite 8
- **Routing:** `react-router-dom` (client-side routes)
- **Styling:** Tailwind CSS v4 (via `@tailwindcss/vite`) + `src/index.css` / `src/App.css`
- **Movie data (external API):** TMDB (The Movie Database) over HTTP `fetch`
- **Backend-as-a-service:** Firebase Auth (email/password) + Firestore (database)
- **Tooling:** ESLint, Vite dev server/build

Key files:
- `package.json` — dependencies/scripts
- `src/main.jsx` — app entry
- `src/App.jsx` — router/routes
- `src/pages/*` — page/component screens
- `src/services/*` — API/data logic (TMDB, auth, watchlist)
- `src/firebase/firebase.js` — Firebase initialization

---

## 2) How the app starts (boot flow)

1. `index.html` contains `<div id="root"></div>` and loads `/src/main.jsx`.
2. `src/main.jsx` imports React, `createRoot`, global CSS, and `App`.
3. `createRoot(document.getElementById('root')).render(...)` mounts the React app.
4. `<StrictMode>` wraps `<App />` (dev-only checks/double-invocation behaviors to surface issues).

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

**Syntax/concepts:** ES module `import`, JSX, function call to mount the app.

---

## 3) Routing (navigation)

`src/App.jsx` defines client-side routes using React Router:

- `/` → `Home` (`src/pages/home.jsx`)
- `/movie/:id` → `Moviedetail` (`src/pages/moviedetail.jsx`)

```jsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/movie/:id" element={<Moviedetail />} />
  </Routes>
</BrowserRouter>
```

**Important decisions/concepts:**
- `BrowserRouter` provides routing context.
- `:id` is a URL parameter. `Moviedetail` reads it with `useParams()`.
- Navigation from the list uses `<Link to={...}>` (no full page reload).

**Current gap:** `login`/`signup`/`profile`/`watchlist`/`search` pages exist but are not routed in `App.jsx`.

---

## 4) Pages & components (UI layer)

### `src/pages/home.jsx` (movie list)
- **State:** `movies` (array), `loading` (bool), `error` (string/null) via `useState`.
- **Side effect:** `useEffect(..., [])` runs once on mount to fetch popular movies.
- **Data flow:** calls `getPopularMovies()` (service) → stores `data.results` in state.
- **Render:** shows loading/error, then maps movies to `<li>` items.
- Each item links to `/movie/${movie.id}` and renders a `Moviecard`.

```jsx
useEffect(() => {
  async function loadMovies() {
    try {
      const data = await getPopularMovies();
      setMovies(data.results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  loadMovies();
}, []);
```

**Syntax/concepts:** `async/await`, `try/catch/finally`, array `.map()`, conditional rendering (`&&`), `key={movie.id}`.

### `src/pages/maoviecard.jsx` (presentational card)
- A simple component receiving props: `{ title, imageurl, rating }`.
- Renders an image, title, rating. No state, no fetching.
- **Note:** filename is misspelled (`maoviecard.jsx`); import path matches it.

### `src/pages/moviedetail.jsx` (detail page)
- Reads `id` from the URL with `useParams()`.
- Fetches details with `getMovieDetails(id)` inside `useEffect([id])`.
- Shows loading/error/detail (title, backdrop image, overview).

**Concept:** the route param is owned/read by the routed component (not by `App.jsx`).

### Other pages (present / partial)
- `src/pages/login.jsx` — controlled form; calls `login(email,password)`; logs success/error.
- `src/pages/singup.jsx` — controlled form (username/email/password); calls `signup(email,password,username)`. (filename misspelled)
- `src/pages/signup.jsx` — static/unused duplicate form (no logic).
- `src/pages/profile.jsx`, `src/pages/watchlist.jsx`, `src/pages/search.jsx` — empty/placeholders.

---

## 5) Services layer (data/access logic)

### `src/services/tmdb.js` (TMDB API)
- `BASE_URL = "https://api.themoviedb.org/3"`
- Reads token from `import.meta.env.VITE_TMDB_READ_TOKEN` (Vite env var).
- `tmdbFetch(endpoint)`:
  - `fetch`es `${BASE_URL}${endpoint}` with Authorization bearer token header.
  - Throws an Error if `!response.ok`.
  - Returns `response.json()`.
- Exports helpers: `getPopularMovies`, `getTrendingMovies`, `getTopRatedMovies`, `getMovieDetails`, `searchMovies`, `getMovieCredits`, `getSimilarMovies`.

**Decision:** centralize fetch + auth header + error handling in one function; endpoint helpers stay small.

### `src/services/tmdbImages.js`
- Builds image URLs from TMDB image base + size + path.
- Returns `null` if no path (guards missing images).

### `src/services/auth.js` (Firebase Auth + user doc)
- Uses Firebase Auth: `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut`, `updateProfile`.
- Uses Firestore: `doc`, `setDoc`.
- `signup(email, password, username)`:
  1. Creates auth user.
  2. Sets `displayName` on the Auth profile (`updateProfile`).
  3. Creates/overwrites `users/{uid}` doc with `{ username, email }`.
- `login` / `logout` wrap Firebase Auth.

**Backend decision:** store username both as Auth `displayName` (convenient) and in Firestore `users` collection (queryable/app data). `uid` is the document ID.

### `src/services/watchlist.js` (Firestore)
- Top-level `watchlist` collection.
- `addToWatchlist(uid, movieId)` → `setDoc` at `watchlist/${uid}_${movieId}` with `{ uid, movieId }`.
- `removeFromWatchlist(uid, movieId)` → `deleteDoc`.
- **Decision:** composite doc ID prevents duplicates; includes `uid` so items can be queried per user.
- **Alternative:** subcollection `users/{uid}/watchlist/{movieId}` (often cleaner for per-user rules).

---

## 6) Firebase setup

`src/firebase/firebase.js`
- Reads config from `import.meta.env.VITE_FIREBASE_*`.
- `initializeApp(firebaseConfig)` creates the app.
- Exports `auth = getAuth(app)` and `db = getFirestore(app)`.

**Concept:** one initialized Firebase app; services import shared `auth`/`db`.

**Env vars needed (`.env`, not committed):**
- `VITE_TMDB_READ_TOKEN`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

---

## 7) Data model (Firestore)

- `users` (collection)
  - doc id: `uid`
  - fields: `username`, `email`
- `watchlist` (collection) — current implementation
  - doc id: `${uid}_${movieId}`
  - fields: `uid`, `movieId`

(If you switch to subcollection: `users/{uid}/watchlist/{movieId}` with `movieId` field.)

---

## 8) React/JS syntax patterns used (quick map)

- **Components:** function components, default exports.
- **Props:** destructuring `({ title, imageurl, rating })`.
- **State:** `useState(initialValue)`.
- **Effects:** `useEffect(() => { ... }, [deps])` for data fetching.
- **Async:** `async function` + `await` + `try/catch/finally`.
- **Modules:** named vs default exports/imports (a source of bugs in this project).
- **Lists:** `.map()` + `key`.
- **Routing hooks/components:** `BrowserRouter`, `Routes`, `Route`, `Link`, `useParams`.
- **Env access (Vite):** `import.meta.env.VITE_*`.

---

## 9) Known issues / gaps (useful to learn from)

- Duplicate/misspelled signup files (`singup.jsx` vs `signup.jsx`); only one is real.
- `maoviecard.jsx` filename typo.
- Auth/login/signup/watchlist/profile/search not wired into routes or UI.
- No auth state handling (who is logged in), no protected routes.
- No form validation / user-facing error messages.
- Missing image fallback when poster/backdrop is `null`.
- No tests; `npm run lint` / manual run are the checks.
- Watchlist service exists but is not connected to any UI.
