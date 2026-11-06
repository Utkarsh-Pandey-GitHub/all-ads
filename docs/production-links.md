# Production handoff

- Web: https://adops-ai-six.vercel.app
- API: https://adops-api-d8r6.onrender.com
- API health: https://adops-api-d8r6.onrender.com/api/v1/health
- GitHub: https://github.com/Utkarsh-Pandey-GitHub/all-ads
- Render service: https://dashboard.render.com/web/srv-dbn4gv95efls739e7tag
- Render database: https://dashboard.render.com/d/dpg-dbn459m1egvs73fs36r0-a
- Vercel project: https://vercel.com/utkarsh-pandey-githubs-projects/adops-ai
- Shareable Android APK: `artifacts/adops-ai-1.0.1-production.apk`

The APK is a standalone release build. It embeds the production API URL, does not need Metro or USB, targets Android SDK 36, and supports Android 7.0 (API 24) and later. Local release, EAS preview, and EAS production use the same AdOps AI signing keystore. The private keystore, EAS credentials file, and passwords are excluded from Git.

Render Free sleeps after inactivity, so the first request after an idle period can take longer. The free Postgres database expires on December 7, 2026 at approximately 2:42 AM IST; migrate or upgrade it beforehand.
