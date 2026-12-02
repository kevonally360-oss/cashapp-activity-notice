# Cash App Activity Notification (fixed package)

## Important
This is Cash App activity-notification receipt. It send official Cash App receipts to verify your payments. Notices must be described as official and recipients should verify activity in the official Cash App.

## Deploy on Render (Web Service)
1. Extract this ZIP. Upload the **contents** of the extracted folder to the top level of a new GitHub repository. The repository root must show `package.json`, `server.js`, and `public/`. Do not upload the enclosing folder as an extra nested directory.
2. In Render, create a **Web Service** connected to that repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables `RESEND_API_KEY` and `EMAIL_FROM` (a sender address/domain verified in Resend). Optional: `SERVICE_NAME`.
6. Deploy. Open the deployed site; it should show a styled green-and-white Cash App activity notice form.

The page includes inline CSS as a fallback, so it remains styled even if the separate stylesheet fails to load.
