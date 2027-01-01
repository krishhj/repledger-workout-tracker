# RepLedger

A mobile-friendly workout tracker for strength, cardio, and running. Log strength sets, reps, and weight in pounds or kilograms, or log cardio and runs with duration and optional distance in kilometers or miles. Browse by week or review the full history.

## Training plan

Open **Plan** for the seven-day Push–Pull–Legs schedule, exercise sets and rep ranges, daily cardio, recovery guidance, and programme notes. The plan can also be opened directly with the site's `#plan` link.

## Use

Open the deployed site on your phone and tap **Log activity** and select Strength, Cardio, or Running. Add sets for strength, or enter duration and optional distance for cardio and running, then save. Pace appears when distance is entered. Use the unit selector to switch display units. Each saved set retains its original unit. Edit a workout using its pencil button.

**Export Excel** downloads an `.xlsx` workbook containing one row per strength set or cardio/running activity, with date, activity, type, sets, reps, weight, duration, distance, and pace as applicable. Export regularly to keep a long-term copy.

Workout data is stored in the browser's local storage on the device where it was entered. It does not sync between devices. Clearing browser data can remove the log. Excel exports are snapshots. On browsers that support the File System Access API, choose **Sync Excel file** to create a workbook that updates when you save or edit a workout. You may need to reconnect the file after reopening the app. On phones and other unsupported browsers, use **Export Excel** to download a fresh copy. The installed web app can work offline after its first successful online visit.

On iPhone, open the site in Safari, tap Share, then Add to Home Screen. On Android, use the browser's Install app or Add to Home screen option.

## Run locally

From this directory:

```sh
python3 -m http.server 8765
```

Visit http://localhost:8765. The app uses plain HTML, CSS, and JavaScript and has no build dependencies. Service workers require HTTPS or localhost.

## Deploy

Publish the repository root with GitHub Pages using the `main` branch. The app uses relative URLs and works under a repository path.
