import { defineConfig } from 'astro/config';

// A user site lives at the root. A project site lives under its repository name.
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const domain = owner && `${owner.toLowerCase()}.github.io`;
const project = repo && repo.toLowerCase() !== domain;

export default defineConfig({
  site: domain ? `https://${domain}` : undefined,
  base: project ? `/${repo}/` : '/',
  devToolbar: { enabled: false },
});
