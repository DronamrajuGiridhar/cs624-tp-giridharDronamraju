# Smart Study Planner — Expo project

## Included functionality
- Assignment CRUD, completion toggle, All/Pending/Done filters.
- Study-session create/read/update/delete.
- Dashboard summaries and upcoming items.
- Progress metrics: completion %, pending, overdue, planned study time.
- AsyncStorage local persistence.
- React Navigation bottom tabs and modal forms.
- Field validation, delete confirmation, clear-data setting.

## Run in GitHub Codespaces
1. Extract/copy this folder into your GitHub repository.
2. In the Codespaces terminal run:
   ```bash
   npm install
   npx expo install --check
   ```
3. If Expo reports dependency mismatches:
   ```bash
   npx expo install --fix
   ```
4. Start:
   ```bash
   npx expo start --tunnel
   ```
5. Scan the QR code with Expo Go on your iPhone.

If Expo Go reports an SDK mismatch, align the project's Expo SDK with the SDK supported by the installed Expo Go app. If tunnel startup fails, try `npx expo start --clear` or resolve the Codespaces tunnel/network issue.

## Data and date formats
- This version uses on-device AsyncStorage. There is no login, cloud sync, backend, or REST API.
- Dates must be entered as YYYY-MM-DD.
- Study start times use 24-hour HH:MM.
- Duration must be 5–720 minutes.

## Important
The project is a working implementation of the scope in the TP02 proposal. Run the application and test each feature on your iPhone before reporting results in the paper. Do not claim tests passed until you have verified them.
