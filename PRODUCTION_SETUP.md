# Production Setup (FutureYou Backend)

This document outlines the steps to deploy the backend to production using MongoDB Atlas and Docker.

1) Create a MongoDB Atlas Cluster
   - Create an Atlas account and a free or paid cluster.
   - Create a database user (strong password) with access to the `future-you` database.
   - Configure Network Access (IP allowlist). If deploying from CI, add CI runner IPs or use VPC peering.
   - Enable automated backups (Atlas offers continuous/cloud backups).

2) Obtain Atlas connection string
   - From Atlas, copy the connection string (SRV) and substitute <user>, <password>, and db name.
   - Example: `mongodb+srv://appuser:StrongPass@cluster0.mongodb.net/future-you?retryWrites=true&w=majority`

3) Configure production environment variables
   - Set the following secrets on your deployment platform or CI/CD pipeline:
     - `MONGODB_URI` (Atlas connection string)
     - `JWT_SECRET` (long random value)
     - `OPENAI_API_KEY` (if using AI features)
     - `NODE_ENV=production`
     - `PORT=4000`

4) Docker deployment (example)
   - Build the image locally: `docker build -t futureyou-backend:latest backend/`
   - Run with Atlas (no local mongo required):

```bash
docker run -e MONGODB_URI="<atlas-uri>" -e JWT_SECRET="<secret>" -e OPENAI_API_KEY="<key>" -p 4000:4000 futureyou-backend:latest
```

5) Using `docker-compose` for production (example)
   - Remove the `mongo` service from `docker-compose.yml` or set `MONGODB_URI` to your Atlas URI in `.env` and run:

```bash
cd backend
MONGODB_URI="<atlas-uri>" JWT_SECRET="<secret>" OPENAI_API_KEY="<key>" docker compose up -d --build
```

6) Backups & Restore
   - Atlas provides automated backups; additionally, you can run `mongodump` periodically.
   - Example backup script included: `scripts/mongodump.sh`.

7) Monitoring & Alerts
   - Configure Atlas alerts (connection errors, disk space, slow queries).
   - Use an APM (Datadog, NewRelic) or Prometheus + Grafana for app metrics.

8) Security
   - Enforce TLS (Atlas enforces TLS)
   - Use strong `JWT_SECRET` and rotate periodically
   - Store secrets in your cloud provider secret manager (AWS Secrets Manager, Azure KeyVault, GitHub Secrets)

9) Scaling
   - Use horizontal scaling for stateless app containers behind a load balancer
   - Monitor DB connection usage; increase pool limits / use Atlas replica set

10) Rollback Plan
   - Keep previous Docker image tag available
   - Use database backups to restore if necessary


If you want, I can:
- Configure CI/CD to deploy the image to your registry and run on push to `main`.
- Wire your Atlas URI into the repo (securely) when you provide it.
