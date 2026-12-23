# Reminders while the app is closed

**Status: not built. It needs decisions and accounts that only the owner has.**

Today a reminder appears only while Imanify is open, and the app says so. A web app cannot wake itself up: a server has to send each reminder through the push
service of the browser.

## What it takes

| Part | Work |
| :--- | :--- |
| Keys | One VAPID key pair. The private half goes on the server only |
| Database | A table `push_subscriptions` (account, address of the device, place rounded, method, language, last sent), with row level security, in a migration 04 |
| App | Ask for permission after a tap, subscribe, show the reminder in the service worker, and unsubscribe on sign-out |
| Service worker | A `push` and a `notificationclick` handler. The present one is generated, so it would import an extra file |
| Sender | Runs every minute, finds the prayers that are due, sends, and deletes addresses that answer 404 or 410 |
| Privacy | The place has to be stored on the server. Today it stays on the device, so the privacy text and the choice in Settings must change |

## The sender is the open question

The API on Render's free plan sleeps when nobody visits, so it cannot do it.

| Option | Cost | Note |
| :--- | :--- | :--- |
| Supabase Cron with an Edge Function | Uses the limits of the plan | Fits best, because the data is already there |
| A paid, always-on service on Render | Monthly | Simplest code |
| An outside timer that calls the API | Free or paid | Wakes the sleeping API, so it can be late |

Check the present prices and limits before choosing.

## Limits that stay

- iPhone and iPad: from iOS 16.4, and only when the app was added to the Home Screen.
- Battery savers on some Android phones delay notifications, so a reminder can be late. It can never replace the adhan or a look at the clock.
- A notification cannot play the full adhan.

## To decide

1. May the rounded place of people who turn this on be stored on the server?
2. Which sender?
3. Which prayers, and how many minutes before?
