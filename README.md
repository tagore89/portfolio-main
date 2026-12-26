# Phanindra Portfolio

Personal portfolio of Kattukolu Phanindra Tagore — BTech CSE (Data Science & Big Data Analytics), KL University.

Open `index.html` in a browser, or enable GitHub Pages (Settings → Pages → Deploy from branch: main) to host it.

## Backend (MongoDB + email notifications)

`server/` is an Express API: `POST /api/requests` saves the form submission to MongoDB and emails the details to Phanindra. `GET /api/requests` (header `x-admin-key`) lists all requests.

Deploy: create a free MongoDB Atlas cluster, then deploy `server/` on Render/Railway with the env vars from `server/.env.example` (Gmail needs an App Password). Finally set `API_BASE` in `index.html` to the deployed backend URL.
