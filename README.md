NFC Final Project - Option A (Embed images base64, publish to GitHub Pages)

How to use (local):
1. Install Node.js (v18+).
2. In project folder run:
   npm install
   npm run dev
3. Open http://localhost:3000/admin/login
   Password: A1B2C3D4
4. Create a new card in the Admin panel, edit it and click Save.
5. Click Publish to publish. If you set GITHUB_TOKEN and GITHUB_REPO envs, it will publish to gh-pages branch automatically.
   If not, it will write the published HTML into /public/cards/{id}/index.html (so you can manually push to GitHub Pages).

Environment variables (optional for auto publish):
  GITHUB_TOKEN=your_personal_access_token
  GITHUB_REPO=user/repo
  GITHUB_BRANCH=gh-pages

Notes:
- Images are embedded as data URLs (base64) when you upload files in the editor, so published HTML is self-contained.
- For production, configure GitHub Pages on your repo to serve gh-pages branch or use the generated public files.
