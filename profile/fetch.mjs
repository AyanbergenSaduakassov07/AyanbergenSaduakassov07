// Reads public GitHub data for the profile cards. No token: print a note and exit 0.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('GITHUB_TOKEN not set: skipping fetch, cards will use sample data.');
  process.exit(0);
}
const { username } = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'));

const query = `query($login:String!){ user(login:$login){
  followers{totalCount} pullRequests{totalCount} issues{totalCount}
  repositories(ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC, first:100){
    totalCount
    nodes{ stargazerCount languages(first:8, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name } } } }
  }
  contributionsCollection{
    totalCommitContributions
    contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount weekday } } }
  }
}}`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
  body: JSON.stringify({ query, variables: { login: username } }),
});
const json = await res.json();
if (!res.ok || json.errors || !json.data?.user) {
  console.error('GitHub API error:', res.status, JSON.stringify(json.errors ?? json).slice(0, 400));
  process.exit(1);
}
const u = json.data.user;
const langs = {};
let stars = 0;
for (const r of u.repositories.nodes) {
  stars += r.stargazerCount;
  for (const e of r.languages.edges) langs[e.node.name] = (langs[e.node.name] ?? 0) + e.size;
}
const cal = u.contributionsCollection.contributionCalendar;
const out = {
  fetchedAt: new Date().toISOString(),
  commits: u.contributionsCollection.totalCommitContributions,
  prs: u.pullRequests.totalCount,
  issues: u.issues.totalCount,
  stars,
  repos: u.repositories.totalCount,
  followers: u.followers.totalCount,
  total: cal.totalContributions,
  days: cal.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, weekday: d.weekday }))),
  languages: langs,
};
mkdirSync(new URL('./data/', import.meta.url), { recursive: true });
writeFileSync(new URL('./data/github.json', import.meta.url), JSON.stringify(out));
console.log(`Saved: ${out.total} contributions, ${out.repos} public repos, ${Object.keys(langs).length} languages.`);
