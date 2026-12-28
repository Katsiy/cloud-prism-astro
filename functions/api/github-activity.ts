interface Env {
  /** Optional GitHub username override via Cloudflare Pages environment variable */
  GITHUB_USERNAME?: string;
  /** Optional comma-separated featured repo names override */
  GITHUB_FEATURED_REPOS?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface ContributionDay {
  date: string;
  level: number;
}

interface ActivityEvent {
  id: string;
  type: string;
  action: string;
  repo: string;
  href: string;
  createdAt: string;
}

interface RepoStat {
  name: string;
  stars: number;
  forks: number;
  pushedAt: string;
}

const DEFAULT_GITHUB_USER = 'octocat';
const DEFAULT_FEATURED_REPOS = ['cloud-prism-astro', 'lens-companion', 'aurora-ui'];

function mapEventAction(type: string, payload?: Record<string, unknown>): string {
  switch (type) {
    case 'PushEvent':
      return '推送提交至';
    case 'ReleaseEvent':
      return '发布新版本于';
    case 'CreateEvent':
      return payload?.ref_type === 'repository' ? '创建了仓库' : '新建分支/标签于';
    case 'ForkEvent':
      return 'Fork 了仓库';
    case 'WatchEvent':
      return 'Star 了仓库';
    case 'IssuesEvent':
      return '更新了 Issue 于';
    case 'PullRequestEvent':
      return '提交/更新了 PR 于';
    default:
      return '活跃于';
  }
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const githubUser = (
    url.searchParams.get('user') ||
    context.env.GITHUB_USERNAME ||
    DEFAULT_GITHUB_USER
  ).trim();

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(githubUser)) {
    return new Response(JSON.stringify({ error: 'Invalid GitHub username' }), {
      status: 400,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const featuredRepos = (context.env.GITHUB_FEATURED_REPOS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const reposToFetch = featuredRepos.length > 0 ? featuredRepos : DEFAULT_FEATURED_REPOS;

  const headers = {
    'User-Agent': 'cloud-prism-astro/1.0',
    Accept: 'application/vnd.github+json',
  };

  try {
    const [contribRes, eventsRes, ...repoResponses] = await Promise.all([
      fetch(`https://github.com/users/${githubUser}/contributions`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      }),
      fetch(`https://api.github.com/users/${githubUser}/events/public?per_page=12`, { headers }),
      ...reposToFetch.map((repo) =>
        fetch(`https://api.github.com/repos/${githubUser}/${repo}`, { headers })
      ),
    ]);

    let totalContributions = 0;
    const days: ContributionDay[] = [];

    if (contribRes.ok) {
      const html = await contribRes.text();
      const totalMatch = html.match(/(\d[\d,]*)\s+contributions\s+in\s+the\s+last\s+year/i);
      if (totalMatch) {
        totalContributions = Number(totalMatch[1].replace(/,/g, '')) || 0;
      }

      const cellRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g;
      let match: RegExpExecArray | null;
      while ((match = cellRegex.exec(html)) !== null) {
        days.push({
          date: match[1],
          level: Number(match[2]) || 0,
        });
      }
      days.sort((a, b) => a.date.localeCompare(b.date));
    }

    const events: ActivityEvent[] = [];
    if (eventsRes.ok) {
      const rawEvents = (await eventsRes.json()) as Array<{
        id?: string;
        type?: string;
        created_at?: string;
        repo?: { name?: string };
        payload?: Record<string, unknown>;
      }>;

      // Collapse consecutive pushes to the same repo on the same day so the feed stays readable
      const seenKey = new Set<string>();
      for (const ev of rawEvents) {
        const repoName = ev.repo?.name || '';
        const type = ev.type || 'Event';
        const dayKey = `${type}:${repoName}:${(ev.created_at || '').slice(0, 10)}`;
        if (type === 'PushEvent' && seenKey.has(dayKey)) continue;
        seenKey.add(dayKey);

        events.push({
          id: ev.id || `${repoName}-${ev.created_at}`,
          type,
          action: mapEventAction(type, ev.payload),
          repo: repoName,
          href: `https://github.com/${repoName}`,
          createdAt: ev.created_at || '',
        });
        if (events.length >= 6) break;
      }
    }

    const repos: RepoStat[] = [];
    for (let i = 0; i < repoResponses.length; i += 1) {
      const res = repoResponses[i];
      if (!res.ok) continue;
      const data = (await res.json()) as {
        name?: string;
        stargazers_count?: number;
        forks_count?: number;
        pushed_at?: string;
      };
      repos.push({
        name: data.name || reposToFetch[i],
        stars: Number(data.stargazers_count || 0),
        forks: Number(data.forks_count || 0),
        pushedAt: data.pushed_at || '',
      });
    }

    return new Response(
      JSON.stringify({
        username: githubUser,
        totalContributions,
        days: days.slice(-182), // Latest 26 weeks (~6 months) for crisp, scannable density
        events,
        repos,
        fetchedAt: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=1800, s-maxage=3600',
        },
      }
    );
  } catch {
    return new Response(JSON.stringify({ error: 'GitHub 数据暂时无法拉取' }), {
      status: 502,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }
}
