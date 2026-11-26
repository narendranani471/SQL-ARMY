# SQL Army

An independent SQL training website with a new SQL Army identity, an independently redesigned interface, and 300 original exercises. The first 36 guided missions are joined by 264 practice exercises covering query foundations, investigations across related tables, and advanced analytics. Every exercise is free and available immediately. No login, subscription, or purchase is needed to practice.

Practice SELECT, filtering, sorting, text and date functions, grouping, aggregates, NULL, CASE, joins, subqueries, EXISTS, set operations, common table expressions, and window functions against fictional training data. The exercise library supports topic search, exact mission-number search, chapter and difficulty filters, solved/unsolved filters, and 24 exercises per page. Existing progress is preserved.

The new practice packs use 66 query families with four purposeful variants per family. Variants change data conditions, thresholds, districts, or analytic parameters; each has a distinct SQL solution and is checked against independently computed expected evidence.

## Run

Requires Node.js. Run `node serve.mjs` and open `http://127.0.0.1:4173`.

No build or package installation is required. Serve the `dist` directory through HTTP; opening `index.html` with a file URL cannot load the SQL worker.

## Implementation

- `dist/index.html`, `styles.css`, `app.js`: responsive interface and game flow.
- `dist/cases.js`: original case definitions, dataset, and guide content.
- `dist/exercises-*.js`: three additional packs of 88 exercises and their fictional evidence tables.
- `tests/expected-*.mjs`: independent JavaScript calculations used to verify each added exercise.
- `dist/db-worker.js`: read-only SQLite execution in a dedicated worker with a query timeout and row limit.
- `dist/vendor`: bundled sql.js 1.13.0 engine, WebAssembly, and license.
- Progress is stored in this browser's localStorage. Reset progress clears training progress. The legacy storage key remains in use so all existing completed exercises and saved queries survive the redesign on the same site and device.

The exercises and data in this project were created for this learning app. They are not a redistributed paid exercise catalog. SQL Army replaces the prior recreation's branding and visual design with a distinct interface. This redesign is not a legal clearance or a trademark availability assessment.

Query execution uses sql.js, distributed under its MIT license. Retain the copyright and license notices in `dist/vendor/sql.js-LICENSE.txt` when redistributing the bundled library. Free access to the website does not itself establish an open-source license for every project file.

## Hosting

Publish the contents of `dist/` with any static web host that supports JavaScript workers and WebAssembly. The application needs no backend, database service, API keys, or build step. Keep the vendor assets and license notice together with the application.

## Verify

Run `node verify.mjs` to test the real bundled SQLite engine, exercise answers against independently computed expected results, and error handling.
