# Security Checklist for FutureYou

This document lists recommended security measures before exposing the product to real users.

1) Secrets & Config
   - Store `MONGODB_URI`, `JWT_SECRET`, and `OPENAI_API_KEY` in a secrets manager (GitHub Secrets, AWS Secrets Manager, etc.).
   - Do NOT commit secrets to the repo.

2) Transport & TLS
   - Serve the API via HTTPS (TLS). If using a cloud load balancer, terminate TLS there.

3) Authentication & Tokens
   - Use strong `JWT_SECRET` (32+ random bytes) and set an expiration for tokens.
   - Support token revocation/rotation for compromised credentials.

4) Rate Limiting & Abuse Protection
   - Add `express-rate-limit` to protect auth endpoints.
   - Use CAPTCHA/verification on sensitive flows if needed.

5) Data Protection
   - Use MongoDB Atlas encryption-at-rest (enabled by default in managed clusters).
   - Restrict access using least-privilege database user accounts.

6) Data Retention & Deletion
   - Implement user data deletion flows (GDPR/PDPA compliance).
   - Keep an audit log for deletion requests.

7) Logging & PII
   - Avoid logging sensitive PII or tokens.
   - Use structured logs and a central log store (LogDNA, Papertrail, Datadog).

8) Vulnerability Management
   - Keep dependencies up to date. Run `npm audit` in CI and schedule regular dependency updates.

9) Privacy
   - Prepare a privacy policy covering medical data handling and user consent.
   - Inform users how their medical PDFs are stored and processed (OpenAI usage, retention).

10) Access Controls
   - Limit access to production secrets and Atlas project to a small set of engineers.

If you want, I can add middleware templates (rate limiter, request size limits, helmet config) and a `SECURITY_CHECKLIST.md` that can be used during deployment.
