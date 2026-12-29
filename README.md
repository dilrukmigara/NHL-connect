# NLH Connect

Sinhala local services directory for Kalutara District, Sri Lanka. Includes 24 active service categories, location filters, provider profiles, feedback, and WhatsApp registration. The password-protected dashboard at `/admin` supports manual entry, moderation and NLH Workers HTML imports.

## Running your own deployment

Use Node.js 22.13+ with npm. Run `npm ci` and `npm run build`. The application uses Vinext and a Cloudflare Workers runtime.

- Set `DATABASE_URL` as a private server secret for a Neon PostgreSQL role with usage and read/write permissions on the `nlh_connect` schema only. Initialize a fresh database with `neon-schema.sql` using a migration role. This shared migration also defines the sibling store schema.
- Configure a strong `NLH_ADMIN_PASSWORD` as a private runtime secret.
- Bind D1 as `DB` for admin sessions and login attempts. These tables are created on first login. The legacy worker migrations in drizzle are not the active directory database.
- Bind R2 as `BUCKET` for profile photos.
- The hosting manifest identifies the original Sites project. Set your own bindings, site identity and share URLs before hosting a separate instance.

Never commit credentials, registration backups or personal records. This repository contains application source and public assets only. Updating GitHub does not move the live database or deploy another site.
