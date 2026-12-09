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
Add entry 3 from my earlier message to code0-log.md, but only keep the "applied" lines you actually did. You did apply the body safety and the empty-update check.