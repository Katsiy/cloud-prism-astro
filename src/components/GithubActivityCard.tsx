import { useEffect, useState } from 'react';
import { FALLBACK_GITHUB_ACTIVITY } from '../data/creations';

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

interface GithubActivityPayload {
  username: string;
  totalContributions: number;
  days: ContributionDay[];
  events: ActivityEvent[];
  repos?: RepoStat[];
}

function formatDateShort(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}.${m}.${day}`;
}

interface GithubActivityCardProps {
  username?: string;
}

export default function GithubActivityCard({ username }: GithubActivityCardProps) {
  const configuredUser = username || FALLBACK_GITHUB_ACTIVITY.username;
  const [data, setData] = useState<GithubActivityPayload>({
    username: configuredUser,
    totalContributions: FALLBACK_GITHUB_ACTIVITY.totalContributions,
    days: [],
    events: FALLBACK_GITHUB_ACTIVITY.events,
  });
  const [liveLoaded, setLiveLoaded] = useState(false);
  const [hoverDay, setHoverDay] = useState<ContributionDay | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query = configuredUser ? `?user=${encodeURIComponent(configuredUser)}` : '';
    fetch(`/api/github-activity${query}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: GithubActivityPayload | null) => {
        if (cancelled || !payload || !payload.username) return;
        setData((prev) => ({
          ...payload,
          totalContributions: payload.totalContributions || prev.totalContributions,
          events: Array.isArray(payload.events) && payload.events.length > 0 ? payload.events : prev.events,
        }));
        setLiveLoaded(true);

        // Sync live star counts on static repo cards if present
        if (Array.isArray(payload.repos)) {
          payload.repos.forEach((r) => {
            const el = document.querySelector(`[data-repo-stars="${r.name}"]`);
            if (el) el.textContent = String(r.stars);
          });
        }
      })
      .catch(() => {
        // Keep graceful fallback
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Group days into 7-day columns (weeks)
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < data.days.length; i += 7) {
    weeks.push(data.days.slice(i, i + 7));
  }

  return (
    <div className="gh-activity-wrap">
      <div className="gh-summary-row">
        <div className="gh-summary-left">
          <span className="gh-live-dot" data-live={liveLoaded ? 'true' : 'false'} aria-hidden="true" />
          <strong className="tabular">{data.totalContributions}</strong>
          <span>contributions in the last year</span>
        </div>
        <a
          className="gh-profile-link"
          href={`https://github.com/${data.username}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          @{data.username} ↗
        </a>
      </div>

      {weeks.length > 0 && (
        <div className="gh-heatmap-panel">
          <div className="gh-heatmap-scroll">
            <div className="gh-heatmap-grid" role="img" aria-label={`GitHub 近半年贡献热力图，过去一年共 ${data.totalContributions} 次贡献`}>
              {weeks.map((week, wIdx) => (
                <div className="gh-heatmap-col" key={wIdx}>
                  {week.map((day) => (
                    <span
                      key={day.date}
                      className={`gh-cell level-${Math.min(4, Math.max(0, day.level))}`}
                      title={`${day.date}`}
                      onMouseEnter={() => setHoverDay(day)}
                      onMouseLeave={() => setHoverDay(null)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="gh-heatmap-foot">
            <span className="gh-hover-readout tabular">
              {hoverDay
                ? `${hoverDay.date} · 活跃度 Lv.${hoverDay.level}`
                : '近 26 周贡献热力图（悬停格子查看日期）'}
            </span>
            <div className="gh-legend" aria-hidden="true">
              <span>少</span>
              <i className="gh-cell level-0" />
              <i className="gh-cell level-1" />
              <i className="gh-cell level-2" />
              <i className="gh-cell level-3" />
              <i className="gh-cell level-4" />
              <span>多</span>
            </div>
          </div>
        </div>
      )}

      <ul className="gh-events-list">
        {data.events.map((ev, idx) => (
          <li className="gh-event-item" key={ev.id}>
            <span className={`gh-event-star ${idx % 2 === 0 ? 'is-azure' : 'is-gold'}`} aria-hidden="true">
              ✦
            </span>
            <div className="gh-event-body">
              <span className="gh-event-action">{ev.action}</span>
              <a
                className="gh-event-repo"
                href={ev.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {ev.repo}
              </a>
            </div>
            <time className="gh-event-time tabular">{formatDateShort(ev.createdAt)}</time>
          </li>
        ))}
      </ul>
    </div>
  );
}
