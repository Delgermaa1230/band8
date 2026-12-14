# band8 — IELTS writing trainer

A Monkeytype-style trainer for IELTS Writing Task 1 and Task 2.

- **Write:** timed exam mode (40 min Task 2, 20 min Task 1), with the clock starting on your first key. It shows a live word count and pace, keeps spellcheck and pasting off as in the computer-delivered exam, and gives a 5-minute checking reminder.
- **Results:** a pace graph, word variety, 7 band 8 sentence structures, and checks for uncountable nouns, missing verb -s, contractions, informal words, mixed British/American spelling and repeated words. "Copy for Claude" formats your answer for full marking.
- **Models:** 100 band 8–9 model answers written by Claude (94 Task 2, 6 Task 1), with highlighted key phrases. **Type it out** is a Monkeytype-style type-along with wpm and accuracy.
- **History and stats:** past answers, personal bests, a practice calendar and essay-type coverage.

It is a static site: `index.html`, `essays.json` and `config.js`. With no configuration, everything is saved in the browser. Add Supabase to sign in and save to an account across devices.

## Set up Supabase (free)

1. Create a project at <https://supabase.com/dashboard>. The free plan is enough.
2. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and select **Run**.
3. Open **Authentication → URL Configuration** and set **Site URL** to your site address, for example `https://delgermaa1230.github.io/band8/`. Add the same address under **Redirect URLs**.
4. Open the **Connect** dialog, or **Project Settings → API Keys**, and copy the **Project URL** and the **publishable key** (`sb_publishable_…`). Older projects call it the `anon` public key.
5. Put both values in `config.js`:

   ```js
   window.BAND8_CONFIG = {
     supabaseUrl: "https://YOUR-PROJECT.supabase.co",
     supabaseKey: "sb_publishable_..."
   };
   ```

   The publishable key is safe to publish. The row-level security rules in `schema.sql` keep each person's essays private. Never put a **secret** key here.

Sign-in uses an emailed link, so there are no passwords. On the free plan, Supabase pauses a project after a week with no activity; open the dashboard and select **Restore** to wake it.

## Deploy on GitHub Pages (free)

In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then select the `main` branch and the `/ (root)` folder, and save. After a minute or two the site is live at `https://<username>.github.io/band8/`.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app (HTML, CSS and JavaScript) |
| `essays.json` | The 100 model answers and their questions |
| `config.js` | Supabase settings; leave empty for browser-only saving |
| `supabase/schema.sql` | The database table and security rules |
