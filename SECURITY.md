# Security Policy

- Configure `JWT_SECRET` and `MONGO_URI` exclusively through `.env` files (never commit `.env` to Git).
- Always rotate `JWT_SECRET` in production and enforce HTTPS behind a reverse proxy.
