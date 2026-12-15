# StudySprint – Reflection

**1. Which /grill-me recommendation did you disagree with, and why?**
Claude recommended allowing duplicate deck names and most special characters, but I disagreed: two decks called "Biology" would confuse a student, so duplicates now get a `-copy1` suffix, and deck names only allow letters, numbers, spaces, `_` and `.`. I also asked for validation in the browser as well as on the server, so users see a clear message before they submit.

**2. What did you cut from scope, and why?**
I cut login, images, statistics, typed answers and due dates, and moved editing and deleting decks to stretch goals, because the assignment is a 2-hour build and a small app that is tested and live is worth more than a big unfinished one. Deleting a deck (as a soft delete) was added back at the end as a stretch goal once everything else worked.

**3. Name one bug or mistake that a test or git diff caught.**
During the code review a new test failed because the app counted an emoji as 2 characters while the database counts it as 1, so a card full of emoji was rejected too early; fixing the length check made the test pass. Reviewing screenshots also caught the headings showing a fallback font instead of Literata.

**4. What's the difference between your CLAUDE.md rules and a skill like tdd?**
CLAUDE.md holds the rules for this specific project that apply in every session, such as "show a plan first", "ask before adding packages" and "the secret key is server-only". A skill like tdd is a reusable recipe for one kind of job (write a failing test, then make it pass) that works in any project.

**5. Why must .env.local never be committed, and where do the keys live in production?**
The secret key bypasses row level security and gives full access to the database, so if it reached a public GitHub repo anyone (including bots that scan for keys) could read or delete the data; when parts of a key were pasted into chat during this project, that key had to be treated as leaked and replaced with a new one. Locally the keys live in `.env.local`, which is git-ignored, and in production they live in Vercel's Environment Variables.
