# Habit

Habit is a phone app that helps you keep small habits every day. You check them off, and the app counts your streaks and shows how your week went.

![The three looks: Ink, Terminal and Summit](docs/three-looks.png)

## What it can do

- Three types of habits: a check, a count (8 glasses) and a timer (25 minutes)
- Choose the days of each habit. A day off doesn't break a streak
- Streaks, the best streak and the history of each habit
- A focus timer that also goes on when the phone is locked
- Twelve awards, for example for 30 days in a row
- Your week: a short look back at the last week, with a picture to share
- A daily reminder, and one for each habit
- Three looks: Ink, Terminal and Summit
- A demo, to try it without an account

![Details, the timer and Your week](docs/screens.png)

## Built with

- App: React Native with Expo SDK 58, Expo Router and Reanimated, in JavaScript
- Backend: Laravel 12 with Sanctum, and MySQL

## How to run it

You need:

- Node.js 22.13 or newer
- PHP 8.2 or newer with the extensions `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `zip`, `curl` and `bcmath`
- Composer
- MySQL on port 3306, for example from XAMPP
- Expo Go for SDK 58 on your phone

1. Clone the project and open its folder.

   ```
   git clone https://github.com/XtremeThaqi/Habit-Tracker.git
   cd Habit-Tracker
   ```

2. Create an empty database with the name `habit_tracker`, for example in phpMyAdmin.

3. Set up the backend.

   ```
   cd backend
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan migrate
   cd ..
   ```

   In the old command prompt of Windows, write `copy` and not `cp`. The file `.env` has the user `root` without a password, like in XAMPP. Change it there if yours is different.

4. Install the app and start everything.

   ```
   npm install
   npm run dev
   ```

   This opens the API on port 8010 in a second window, and Expo on port 8081.

5. Scan the QR code with your phone. The phone and the computer must be on the same Wi-Fi. If the app can't connect, allow PHP and Node.js in the firewall of your computer.

### Mac and Linux

`npm run dev` uses the Windows command `start`. On Mac and Linux start the two parts in two terminals:

```
npm run api
```

```
npm start
```

## Online

The API can also run on Render, with `backend/Dockerfile` and a MySQL or TiDB database. Render needs these values: `APP_KEY`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD`.

The app uses the online API when its address is in the file `.env.local` in the main folder. Without it the app uses the API on your computer.

```
EXPO_PUBLIC_API_URL=https://your-api.onrender.com
```

Start Expo again with `npx expo start --clear` after a change.

The website is the same app and runs on Vercel, the settings are in `vercel.json`. It needs `EXPO_PUBLIC_API_URL` in the project settings. On a PC it shows the app in a phone.

With your own addresses, write the one of your website in `backend/config/cors.php` and the one of your API in `vercel.json`, or the browser blocks the requests.

A demo is a new user with example habits. It is over after 24 hours. Old demos are deleted when the API starts, when somebody makes a new one, or with `php artisan demos:delete`.

### Reminders on the website

The app on the phone plans its reminders itself. A browser can't do that, so the API sends them with Web Push. On an iPhone it works only when Habit is on the Home Screen.

The API needs these 4 settings, on Render or in `backend/.env`:

- `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` - make them once with `npx web-push generate-vapid-keys`
- `VAPID_SUBJECT` - `mailto:` and your email, or the address of the website
- `CRON_KEY` - a long random text

The website needs the same public key as `EXPO_PUBLIC_VAPID_KEY`. Without it the reminders don't show there.

Something has to call the API every minute, for example cron-job.org: `POST /api/reminders/send` with the header `X-Cron-Key` and the `CRON_KEY`. A reminder that is more than 15 minutes late is not sent anymore.

## Tests

The backend tests use SQLite in memory, so they never touch your database. PHP needs the extensions `pdo_sqlite` and `sqlite3` for them.

```
cd backend
php artisan test
```

## Folders

- `app` - the screens
- `src/components` - the parts of the screens. `ink`, `terminal` and `summit` have what each look draws in its own way
- `src/context` - the user, the habits, the timer and the look
- `src/utils` and `src/data` - dates, streaks, reminders, icons and other small things
- `src/looks.js` - the colours, fonts and sizes of the three looks
- `backend` - the Laravel API

## Licence

MIT, see [LICENSE](LICENSE).
