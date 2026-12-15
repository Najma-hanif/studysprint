# StudySprint – Reflection

**1. Which /grill-me recommendation did you disagree with, and why?**
Claude suggested allowing duplicate deck names and most characters. I said no: two decks called "Biology" would be confusing, so duplicates get "-copy1" added, and names only allow letters, numbers, spaces, _ and ".".

**2. What did you cut from scope, and why?**
I cut login, images, stats, typed answers and due dates, and left edit/delete as stretch goals. With only two hours, I'd rather ship a small app that works and is tested than a big one that isn't finished.

**3. Name one bug or mistake that a test or git diff caught.**
A test caught that emoji were counted as two characters instead of one, so some valid cards were rejected. The test failed first, I fixed the length check, and it passed.

**4. What's the difference between your CLAUDE.md rules and a skill like tdd?**
CLAUDE.md is the rulebook for this project, like "plan first" and "keep the secret key on the server". A skill like tdd is a reusable way of working (write a failing test, then make it pass) that I can use on any project.

**5. Why must .env.local never be committed, and where do the keys live in production?**
The secret key gives full access to the database, so anyone who saw it on GitHub could read or delete the data. It stays in .env.local on my laptop, which Git ignores, and in Vercel's Environment Variables for the live site.
