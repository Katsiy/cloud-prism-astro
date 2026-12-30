import { useEffect, useRef, useState } from 'react';
import { FALLBACK_GITHUB_ACTIVITY } from '../data/creations';
import { useLang } from '../i18n/useLang';

interface ContributionDay {
  date: string;
  level: number;
}

interface ActivityEvent {
  id: string;
  type: string;
  action: string;
  actionEn?: string;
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

const KNOWN_EVENT_TYPES = new Set([
  'PushEvent',
  'ReleaseEvent',
  'CreateEvent',
  'ForkEvent',
  'WatchEvent',
  'IssuesEvent',
  'PullRequestEvent',
]);

interface GithubActivityCardProps {
  username?: string;
}

export default function GithubActivityCard({ username }: GithubActivityCardProps) {
  const { t, isEn } = useLang();
  const configuredUser = username || FALLBACK_GITHUB_ACTIVITY.username;
  const [data, setData] = useState<GithubActivityPayload>({
    username: configuredUser,
    totalContributions: FALLBACK_GITHUB_ACTIVITY.totalContributions,
    days: [],
    events: FALLBACK_GITHUB_ACTIVITY.events,
  });
  const [liveLoaded, setLiveLoaded] = useState(false);
  const [hoverDay, setHoverDay] = useState<ContributionDay | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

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

  // Group days into 7-day columns (26 weeks)
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < data.days.length; i += 7) {
    weeks.push(data.days.slice(i, i + 7));
  }

  // Auto-scroll heatmap to the most recent active weeks on narrow viewports
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || weeks.length === 0) return;

    const scrollToRecent = () => {
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft = el.scrollWidth;
      }
      setCanScrollLeft(el.scrollLeft > 4);
    };

    const onScroll = () => {
      setCanScrollLeft(el.scrollLeft > 4);
    };

    scrollToRecent();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', scrollToRecent, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', scrollToRecent);
    };
  }, [weeks.length]);

  const contribTemplate = t('gh.contrib26w', '近 26 周共 {n} 次贡献');
  const [contribPrefix, contribSuffix] = contribTemplate.split('{n}');
  const hasHeatmap = weeks.length > 0;

  const getEventAction = (ev: ActivityEvent) => {
    if (KNOWN_EVENT_TYPES.has(ev.type)) {
      return t(`gh.event.${ev.type}`, isEn ? (ev.actionEn ?? ev.action) : ev.action);
    }
    return t('gh.event.default', isEn ? (ev.actionEn ?? 'Active in') : ev.action);
  };

  return (
    <div className="gh-activity-wrap">
      <div className="gh-summary-row">
        <div className="gh-summary-left">
          <span className="gh-live-dot" data-live={liveLoaded ? 'true' : 'false'} aria-hidden="true" />
          <span>
            {contribPrefix}
            <strong className="tabular">{data.totalContributions}</strong>
            {contribSuffix}
          </span>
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

      <div className={`gh-body-split ${hasHeatmap ? 'has-heatmap' : ''}`}>
        {hasHeatmap && (
          <div className="gh-heatmap-panel">
            <div className={`gh-heatmap-scroll-wrap ${canScrollLeft ? 'has-left-fade' : ''}`}>
              <div className="gh-heatmap-scroll" ref={scrollRef}>
                <div
                  className="gh-heatmap-grid"
                  role="img"
                  aria-label={contribTemplate.replace('{n}', String(data.totalContributions))}
                >
                  {weeks.map((week, wIdx) => (
                    <div className="gh-heatmap-col" key={wIdx}>
                      {week.map((day) => (
                        <span
                          key={day.date}
                          className={`gh-cell level-${Math.min(4, Math.max(0, day.level))}`}
                          title={day.date}
                          onMouseEnter={() => setHoverDay(day)}
                          onMouseLeave={() => setHoverDay(null)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="gh-heatmap-foot">
              <span className="gh-hover-readout tabular">
                {hoverDay
                  ? t('gh.heatmapHover', '{date} · 活跃度 Lv.{level}')
                      .replace('{date}', hoverDay.date)
                      .replace('{level}', String(hoverDay.level))
                  : t('gh.heatmapHint', '近 26 周')}
              </span>
              <div className="gh-legend" aria-hidden="true">
                <span>{t('gh.legendLess', '少')}</span>
                <i className="gh-cell level-0" />
                <i className="gh-cell level-1" />
                <i className="gh-cell level-2" />
                <i className="gh-cell level-3" />
                <i className="gh-cell level-4" />
                <span>{t('gh.legendMore', '多')}</span>
              </div>
            </div>
          </div>
        )}

        <ul className="gh-events-list">
          {data.events.map((ev, idx) => (
            <li className="gh-event-item" key={ev.id}>
              <span
                className={`gh-event-dot ${idx % 2 === 0 ? 'is-azure' : 'is-gold'}`}
                aria-hidden="true"
              />
              <div className="gh-event-body">
                <span className="gh-event-action">{getEventAction(ev)}</span>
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
    </div>
  );
}
