# Security

Last reviewed: 23 December 2026, on branch `feat/imanify-production-completion`.

Please report a security problem privately to the maintainer, [Temkin Abdulmelik (@Temkin236)](https://github.com/Temkin236),
not in a public issue.

## Old commits

The history from before 22 December 2026 needs a cleanup that only the owner can approve. The details and the plan are with the owner and are
left out here on purpose. Never deploy a commit from before that date: its sign-in was not safe.

## Search for secrets

Run on 22 December 2026 with [gitleaks](https://github.com/gitleaks/gitleaks) 8.30.1, with values hidden:

| Where | Result |
| :--- | :--- |
| All commits (83 on that day) on all branches | No key or token found |
| Source, documents and tests | No key or token found |
| Built website (`frontend/dist`) | No key or token found |

GitHub Actions repeats the search on every push. It also fails when an account file or an `.env` file is tracked.

## How the app protects people

- **Sign-in:** Supabase Auth keeps the passwords. The API checks each token and never trusts a user id from a request.
- **Separation:** each query carries the person's own token, so row level security applies. The service role key is not needed.
- **Password reset:** the answer is the same whether or not an address has an account. A link works once. An ordinary session cannot be used to
  reset a password without the old one.
- **Leaving:** deleting the account needs the password and removes all rows on the server. Downloading the data comes first in the dialog.
- **Limits for each address:** 30 sign-in attempts and 1,000 other requests in 15 minutes, 60 assistant requests a minute, 20 error reports in ten minutes. They
  depend on `TRUST_PROXY_HOPS`, see [DEPLOYMENT.md](DEPLOYMENT.md).
- **AI costs:** each person can ask 60 questions a day, and the whole app sends 1,500 requests a day to the providers. After that the reference library answers. An answer
  is stopped after two minutes. The counts are kept in memory, so also set a spending limit at each provider.
- **Error reports** hold no request bodies, questions, addresses or tokens. See [MONITORING.md](MONITORING.md).
- **AI keys** stay on the server. The browser never sees them. Answers are shown as text, so HTML in them does nothing.
- **Browser rules:** `vercel.json` sends a content security policy (own scripts only), forbids framing, and limits location and microphone to the app itself.
- **Service worker:** it stores the app's files and public Quran text, never an answer of the API.
- **Packages:** `npm audit` reports nothing for the backend. For the frontend it reports one low problem in a build tool, on Windows only.

## Known limits

- The session token is kept in the browser's local storage. A script running in the page could read it, which is why the content security policy
  allows only the app's own scripts.
- Signing out everywhere ends the renewal of other sessions at once. An access token that was already issued works until it expires, one hour by default.
- Account deletion relies on a database function of migration 03. It is tested on a local Supabase stack, not on the hosted project.
