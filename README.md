# Northstar Jobs

A full-stack job board built with React, Express, Node.js, and MongoDB. Northstar pairs a calm, editorial interface with straightforward job search and employer posting tools.

## What’s included

- Search jobs by title, keyword, company name, or location.
- Browse companies, see their open-role counts, and open a company’s jobs from its logo.
- Filter by work arrangement and browse job categories.
- Open job details and apply directly through the website.
- Submit an application with contact details, a resume link, and an optional note; applications are stored in MongoDB and linked to the job.
- Create an applicant account, sign in, and view submitted applications from the candidate profile.
- Post new openings through the employer form.
- Store job listings in the `jobs` collection and applications in the `applicants` collection, with a seed script for sample roles.

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- A MongoDB instance, local or hosted

## Get started

1. Install dependencies from the project root:

   ```bash
   npm install
   ```

2. Configure the API. Copy `server/.env.example` to `server/.env`, set `MONGODB_URI`, and replace `JWT_SECRET` with a random secret at least 32 characters long.

3. Add sample job listings from a range of companies:

   ```bash
   npm run seed
   ```

4. Start the API and React development server:

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite (usually `http://localhost:5173`). The API runs on port `5000`.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `MONGODB_URI` | — | MongoDB connection string (required) |
| `PORT` | `5000` | Express API port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed browser origin |
| `JWT_SECRET` | — | Secret used to sign applicant login tokens (required) |

Applicants can create accounts from the **Sign in** link in the navigation. Register with the same email address used on previous applications to see those applications on the profile page.

The client uses Vite’s development proxy to forward `/api` requests to the API. For production, build the client with `npm run build` and configure your hosting platform to serve the generated `client/dist` directory and route `/api` to the Express server.
