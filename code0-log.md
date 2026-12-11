# Code0 Usage Log

## 1. Monitor model
- What I asked: Mongoose schema for Monitor with validation and defaults
- What Code0 gave me: Monitor.js plus its own test of defaults and URL validation
- What I checked or changed myself: read every field, added trim and custom
  required messages, ran my own tests (ftp:// rejected, https://example.com valid)
- Final result: Monitor.js committed

## 2. Review of Check model
- What I asked: Review Check.js and list suggestions without changing the file
- What Code0 gave me: 4 suggestions: range checks for statusCode and
  responseTimeMs, a compound index on monitor and checkedAt, trimming and
  limiting the error text, and consistent file name casing
- What I checked or changed myself: applied the first three, checked that the
  file is named Check.js with a capital C, then ran my own test with bad values
  (status 'maybe', statusCode 99, responseTimeMs -5) and saw them rejected
- Final result: Check.js updated and committed

## 3. Review of monitor controller
- What I asked: Review monitorController.js, list suggestions, don't change anything
- What Code0 gave me: 6 suggestions (request body validation, ObjectId validation,
  Mongoose error mapping, empty-update check, atomic monitor limit, delete transaction)
- What I checked or changed myself: applied body safety (req.body || {}) and the
  empty-update check. Skipped ObjectId and Mongoose error mapping because my central
  error handler already returns 400 for both (covered by a Jest test). Skipped the
  atomic limit and the transaction as overkill, and listed them as known limitations
- Final result: monitorController.js updated, 10 Jest tests passing

## 4. Review of Dashboard.jsx
- What I asked: Review Dashboard.jsx for bugs and missing error/loading handling, no changes
- What Code0 gave me: 11 suggestions (error and empty message both showing, array
  check, overlapping polls, delete state, stale error after delete, polling in
  hidden tabs, Invalid Date, abort on unmount, retry button)
- What I checked or changed myself: applied 4 (error vs empty message, array
  check, clear error after delete, safe date in MonitorRow). Skipped 7 as overkill
  for this app. Tested by stopping the backend and checking that only the error shows
- Final result: Dashboard.jsx and MonitorRow.jsx updated and committed

## 5. Review of Incidents page and PostmortemBox
- What I asked: Review Incidents.jsx and PostmortemBox.jsx for bugs, no changes
- What Code0 gave me: 7 suggestions. The most important was that PostmortemBox.jsx
  contained a copy of the Incidents page and imported itself
- What I checked or changed myself: confirmed the bug by opening the file, replaced
  it with the correct component, added the missing postmortem column to Incidents.jsx,
  guarded status and date formatting. Skipped the polling race and unmount guard as
  overkill. Tested by saving a note and refreshing the page
- Final result: postmortem notes persist after refresh