# TODO: Setup PostgreSQL Database on Neon

- [x] Log in to Neon Console: Go to https://console.neon.tech/ and sign in with your account.
- [x] Create a New Project: Click "Create a project" and name it something like "store-rating-app". Choose the region closest to you.
- [x] Get Connection String: After project creation, go to the "Connection Details" section and copy the PostgreSQL connection string (it should look like `postgresql://username:password@hostname/database?sslmode=require`).
- [x] Run SQL Script: In the Neon SQL Editor (accessible from the project dashboard), paste and execute the contents of `database/init.sql` to create the schema and insert sample data.
- [x] Create .env File: In the `backend/` directory, create a `.env` file and add `DATABASE_URL=your_neon_connection_string_here`.
- [x] Update server.js (if needed): Ensure `backend/server.js` uses the DATABASE_URL from .env (it already does via dotenv).
- [ ] Resume Neon Project: If the project is paused (common in free tier after inactivity), go to Neon console, select the project, and click "Resume" to activate it.
- [ ] Test Connection: Run the backend server (`npm start` in backend/) and check if it connects successfully to Neon.
- [ ] Verify Schema: Use Neon's SQL Editor or a tool like pgAdmin to confirm tables (Users, Stores, Ratings) and sample data are created.
