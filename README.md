# Movie Search App

A beginner-friendly API search app built with **HTML**, **CSS**, and **vanilla JavaScript**.

This project lets users search for movies, series, and anime-style titles using the public **OMDb API**. Users can view search results, open more details, save favorites, view favorites later, remove favorites, and reuse recent searches.

## What This Project Teaches

This project was built to help you understand how frontend apps work with APIs.

You will practice:

- Getting user input from a form
- Building an API request URL
- Using `fetch()` to request data from a public API
- Using `async` and `await` to wait for API responses
- Using `try/catch` to handle errors
- Converting API responses into JavaScript data with `.json()`
- Showing loading, success, error, and no-results messages
- Rendering API results on the page
- Fetching more details for one selected result
- Saving data in the browser with `localStorage`

## Features

- Search for movies, series, and anime titles
- Fetch results from the OMDb API
- Show a loading message while data is being fetched
- Show a helpful error message if something goes wrong
- Show a no-results message when nothing is found
- Click a result to view more details
- Save favorite titles
- View saved favorites later
- Remove titles from favorites
- Save and reuse recent searches
- Mobile-friendly layout

## Technologies Used

- HTML
- CSS
- Vanilla JavaScript
- `fetch`
- `async/await`
- `try/catch`
- `localStorage`
- OMDb API

## Folder Structure

```text
movie-search-app/
  index.html
  styles.css
  app.js
  server.js
  README.md
```

### `index.html`

This file contains the page structure.

It includes:

- The app title
- The search form
- The status message area
- The results section
- The favorites section
- The recent searches section
- The details dialog/modal

### `styles.css`

This file controls how the app looks.

It includes:

- Desktop layout
- Mobile layout
- Result cards
- Buttons
- Favorites list
- Recent search chips
- Details modal styling
- Loading/error/success message styles

### `app.js`

This is the main JavaScript file.

It handles:

- Reading the search input
- Calling the OMDb API
- Displaying results
- Opening the details modal
- Saving favorites
- Removing favorites
- Saving recent searches
- Reading and writing `localStorage`

### `server.js`

This is a small local development server.

It lets you run the project at:

```text
http://127.0.0.1:5173
```

## How To Run The Project

Open a terminal inside the project folder:

```text
C:\Users\solace_okere\Documents\API project\testing\movie-search-app
```

Then run:

```bash
node server.js
```

Open this URL in your browser:

```text
http://127.0.0.1:5173
```

## How The API Works

The app uses the OMDb API.

OMDb means **Open Movie Database**.

An API is a service that lets your app request data from another website or database.

For example, when you search for `naruto`, the app sends a request like this:

```text
https://www.omdbapi.com/?apikey=thewdb&s=naruto
```

This means:

```text
https://www.omdbapi.com/   The API website
apikey=thewdb              The API key
s=naruto                   The search term
```

The API sends back JSON data.

JSON looks like JavaScript objects and arrays. The app converts the response into usable JavaScript with:

```js
const data = await response.json();
```

## Search Flow

When a user searches, this happens:

```text
User types a title
      ↓
User submits the form
      ↓
JavaScript gets the search value
      ↓
The app builds an API URL
      ↓
fetch() sends a request to OMDb
      ↓
The app waits for the response
      ↓
The response is converted to JSON
      ↓
The app checks for errors or no results
      ↓
Results are displayed as cards
```

## Details Flow

The first API request only gives basic information, such as:

- Title
- Year
- Type
- Poster
- IMDb ID

When a user clicks **Details**, the app makes a second API request using the hidden IMDb ID.

Example:

```text
https://www.omdbapi.com/?apikey=thewdb&i=tt0988824&plot=full
```

The `i` parameter means:

```text
Get the exact title with this IMDb ID.
```

This gives the app more details, such as:

- Plot
- Genre
- Runtime
- Director
- Actors
- IMDb rating
- Release date

The IMDb ID is not shown to the user, but the code still uses it because it is the safest way to request the exact title.

## Favorites

When a user clicks **Save**, the title is added to the favorites list.

Favorites are saved in `localStorage`, so they remain after refreshing the page.

The app saves favorites like this:

```js
localStorage.setItem(key, JSON.stringify(value));
```

Because `localStorage` can only store strings, the app uses `JSON.stringify()` to turn the favorites array into a string.

When the app loads again, it reads favorites like this:

```js
JSON.parse(savedValue);
```

That turns the saved string back into a JavaScript array.

## Recent Searches

Every time a user searches, the app saves that search term.

Recent searches are also saved in `localStorage`.

The app keeps the newest searches first and stores up to 8 recent searches.

Users can click a recent search to run it again.

## Important JavaScript Concepts

### `fetch`

`fetch()` is used to request data from an API.

```js
const response = await fetch(url);
```

### `async/await`

API requests take time. `async/await` lets the app wait for the API response before continuing.

```js
async function searchMovies(searchTerm) {
  const response = await fetch(url);
}
```

### `try/catch`

`try/catch` helps the app handle errors without crashing.

```js
try {
  const response = await fetch(url);
} catch (error) {
  setStatus("Something went wrong.", "error");
}
```

### `localStorage`

`localStorage` saves data in the browser.

This project uses it for:

- Favorites
- Recent searches

## Example Searches

Try searching:

- `naruto`
- `one piece`
- `avatar`
- `star wars`
- `inception`
- `black panther`
- `attack on titan`

## Notes

- This app does not stream or play movies.
- It is a search and watchlist app.
- OMDb returns a limited number of results per search.
- Some titles may not have posters, actors, or full details.
- The app handles missing data with fallback text like `Cast unavailable`.

## Possible Future Improvements

- Add pagination to show more than the first page of results
- Add filters for movie, series, or episode
- Add a clear favorites button
- Add dark mode
- Add sorting by year or title
- Add a dedicated favorites page
- Show more detailed loading indicators

## Summary

This project shows how a real frontend app communicates with a public API.

The main idea is:

```text
User input -> API request -> API response -> JavaScript data -> UI update
```

That pattern is used in many real apps, including weather apps, recipe apps, book search apps, shopping apps, and dashboards.
