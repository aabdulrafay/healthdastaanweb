# HealthDastaan Web Deployment Architecture

This document describes the production and staging deployment topology for the **HealthDastaan Web Application**.

---

## 1. Architectural Topology Overview

HealthDastaan Web is packaged as a single Next.js application (App Router) serving three role-based portals on one domain:

- `/doctor`: Healthcare providers & mental-health specialists
- `/org`: Clinic & hospital administrators
- `/admin`: Platform superadmins & compliance auditors

### Domain Routing

- **Production**: `https://healthdastaan.com` (Reverse proxied to Next.js container on port 3000)
- **Staging**: `https://staging.healthdastaan.com`
- **Backend API**: `https://api.healthdastaan.com` (NestJS backend API repository)

> [!NOTE]
> **Future Subdomain Evolution**: The platform superadmin area (`/admin`) may later be routed to `admin.healthdastaan.com`. However, all application routing remains path-based internally (`/admin`) to maintain unified state management, unified i18n configurations, and simplified single-container orchestration.

```
                              +-------------------------+
                              |   DNS / Cloudflare      |
                              +------------+------------+
                                           |
                                           v
                             +---------------------------+
                             |   Nginx Reverse Proxy     |
                             |   (Let's Encrypt SSL/TLS) |
                             +-------------+-------------+
                                           |
                   +-----------------------+-----------------------+
                   |                                               |
         host: healthdastaan.com                       host: api.healthdastaan.com
                   |                                               |
                   v                                               v
        +---------------------+                        +-----------------------+
        | Next.js Container   |                        | NestJS API Container  |
        | (healthdastaan-web) |                        | (healthdastaan-api)   |
        | Port: 3000          |                        | Port: 3000            |
        +----------+----------+                        +-----------+-----------+
                   |                                               |
                   +-------------- healthdastaan-net --------------+
                                (Internal Docker Bridge)
```

---

## 2. API Communication: Browser vs. Internal Docker Network

HealthDastaan utilizes two distinct URL configurations:

| Variable                   | Target Destination            | Usage Context                                                                                             | Example (Dev)           | Example (Prod)                  |
| :------------------------- | :---------------------------- | :-------------------------------------------------------------------------------------------------------- | :---------------------- | :------------------------------ |
| `NEXT_PUBLIC_API_BASE_URL` | User's Web Browser -> Backend | Client-side fetch requests initiated in the user's browser. Inlined into JavaScript bundle at build time. | `http://localhost:3000` | `https://api.healthdastaan.com` |
| `INTERNAL_API_BASE_URL`    | Next.js Server -> Backend     | Server Components, Route Handlers, and SSR calls inside Docker network. Evaluated at runtime.             | `http://backend:3000`   | `http://backend:3000`           |

---

## 3. Production Nginx Configuration Example

```nginx
# /etc/nginx/sites-available/healthdastaan.com

server {
    listen 80;
    server_name healthdastaan.com www.healthdastaan.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name healthdastaan.com;

    ssl_certificate /etc/letsencrypt/live/healthdastaan.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/healthdastaan.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Forwarding to Next.js container (host port 3001)
    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static assets caching
    location /_next/static {
        proxy_pass http://127.0.0.1:3001;
        proxy_cache_valid 200 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

---

## 4. Staging Environment (`staging.healthdastaan.com`)

The staging environment mirrors production with:

1. `NEXT_PUBLIC_API_BASE_URL=https://staging-api.healthdastaan.com`
2. Staging database and sandbox AI models.
3. Automated continuous deployment via GitHub Actions after successful CI runs on `chore/*` or feature branches.
