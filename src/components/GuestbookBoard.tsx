import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useLang, type Lang } from '../i18n/useLang';

interface GuestbookEntry {
  id: string;
  nickname: string;
  site?: string;
  mood: string;
  content: string;
  reply?: string;
  status?: 'pending' | 'approved';
  createdAt: string;
}

interface Props {
  storageKey: string;
  maxLength: number;
  qq: string;
}

const MOOD_ITEMS = [
  { value: '打个招呼', key: 'gb.mood.hello' },
  { value: '返图/约拍', key: 'gb.mood.photo' },
  { value: '交换友链', key: 'gb.mood.friends' },
  { value: '碎碎念', key: 'gb.mood.chat' },
] as const;

const MOOD_KEY_MAP: Record<string, string> = Object.fromEntries(
  MOOD_ITEMS.map((item) => [item.value, item.key])
);

const ADMIN_SESSION_KEY = 'cloud-prism-gb-admin-token';
const API_BASE = (import.meta.env.PUBLIC_API_BASE || '').replace(/\/+$/, '');
const apiUrl = (path: string) => `${API_BASE}${path}`;

function formatDate(iso: string, lang: Lang): string {
  const locale =
    lang === 'en' ? 'en-US' : lang === 'ja' ? 'ja-JP' : lang === 'zh-TW' ? 'zh-TW' : 'zh-CN';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function GuestbookBoard({ maxLength, qq }: Props) {
  const { lang, t } = useLang();
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadErrorKey, setLoadErrorKey] = useState('');

  // Public form state
  const [nickname, setNickname] = useState('');
  const [site, setSite] = useState('');
  const [mood, setMood] = useState<string>(MOOD_ITEMS[0].value);
  const [content, setContent] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState('');
  const [noticeActive, setNoticeActive] = useState(false);

  // Owner moderation modal state (triggered ONLY via ?admin=1)
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminErrorKey, setAdminErrorKey] = useState('');
  const [adminEntries, setAdminEntries] = useState<GuestbookEntry[]>([]);
  const [adminFilter, setAdminFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const tokenInputRef = useRef<HTMLInputElement | null>(null);

  const fetchPublicEntries = useCallback(async () => {
    setLoading(true);
    setLoadErrorKey('');
    try {
      const res = await fetch(apiUrl('/api/guestbook'), { cache: 'no-store' });
      const data = (await res.json()) as { entries?: GuestbookEntry[]; error?: string };
      if (!res.ok) {
        setLoadErrorKey('gb.errLoad');
        return;
      }
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch {
      setLoadErrorKey('gb.errNetworkLoad');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAdminEntries = useCallback(async (token: string) => {
    setAdminLoading(true);
    setAdminErrorKey('');
    try {
      const res = await fetch(apiUrl('/api/guestbook/admin'), {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = (await res.json()) as { entries?: GuestbookEntry[]; error?: string };
      if (!res.ok) {
        setAdminAuthed(false);
        setAdminErrorKey('gb.adminErrBadToken');
        try {
          window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
        } catch {}
        return false;
      }
      const list = Array.isArray(data.entries) ? data.entries : [];
      setAdminEntries(list);
      setReplyDrafts((prev) => {
        const next = { ...prev };
        for (const item of list) {
          if (next[item.id] === undefined) next[item.id] = item.reply || '';
        }
        return next;
      });
      setAdminAuthed(true);
      setAdminToken(token);
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, token);
      } catch {}
      return true;
    } catch {
      setAdminErrorKey('gb.adminErrConnect');
      return false;
    } finally {
      setAdminLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPublicEntries();
    try {
      const params = new URLSearchParams(window.location.search);
      const savedToken = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
      if (params.get('admin') === '1') {
        setAdminOpen(true);
        if (savedToken) {
          setTokenInput(savedToken);
          void fetchAdminEntries(savedToken);
        }
      }
    } catch {}
  }, [fetchPublicEntries, fetchAdminEntries]);

  // Auto-focus token input & bind Esc close when admin modal opens
  useEffect(() => {
    if (!adminOpen) return;
    if (!adminAuthed) {
      window.setTimeout(() => tokenInputRef.current?.focus(), 40);
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAdminOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminOpen, adminAuthed]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorKey('');
    setNoticeActive(false);

    const cleanName = nickname.trim();
    const cleanContent = content.trim();
    if (!cleanName) {
      setErrorKey('gb.errNoName');
      return;
    }
    if (!cleanContent) {
      setErrorKey('gb.errNoContent');
      return;
    }
    if (cleanContent.length > maxLength) {
      setErrorKey('gb.errTooLong');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(apiUrl('/api/guestbook'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: cleanName,
          site: site.trim(),
          mood,
          content: cleanContent,
          website_hp: honeypot,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string; code?: string };
      if (!res.ok) {
        if (data.code === 'SPAM_REJECTED') {
          setErrorKey('gb.errSpam');
        } else if (data.code === 'RATE_LIMITED' || res.status === 429) {
          setErrorKey('gb.errRateLimit');
        } else if (data.code === 'MISSING_NICKNAME') {
          setErrorKey('gb.errNoName');
        } else if (data.code === 'MISSING_CONTENT') {
          setErrorKey('gb.errNoContent');
        } else if (data.code === 'CONTENT_TOO_LONG') {
          setErrorKey('gb.errTooLong');
        } else {
          setErrorKey('gb.errSubmit');
        }
        return;
      }
      setContent('');
      setNoticeActive(true);
      if (adminAuthed && adminToken) {
        void fetchAdminEntries(adminToken);
      }
    } catch {
      setErrorKey('gb.errNetworkSubmit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminLogin = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) {
      setAdminErrorKey('gb.adminErrEmptyToken');
      return;
    }
    await fetchAdminEntries(trimmed);
  };

  const handleAdminLogout = () => {
    setAdminAuthed(false);
    setAdminToken('');
    setAdminEntries([]);
    setAdminErrorKey('');
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {}
  };

  const handleAdminPatch = async (
    id: string,
    payload: { status?: 'approved' | 'pending'; reply?: string }
  ) => {
    if (!adminToken) return;
    setBusyId(id);
    setAdminErrorKey('');
    try {
      const res = await fetch(apiUrl('/api/guestbook/admin'), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ id, ...payload }),
      });
      if (!res.ok) {
        setAdminErrorKey('gb.adminErrAction');
        return;
      }
      await Promise.all([fetchAdminEntries(adminToken), fetchPublicEntries()]);
    } catch {
      setAdminErrorKey('gb.adminErrNetwork');
    } finally {
      setBusyId(null);
    }
  };

  const handleAdminDelete = async (id: string) => {
    if (!adminToken) return;
    setBusyId(id);
    setAdminErrorKey('');
    try {
      const res = await fetch(apiUrl(`/api/guestbook/admin?id=${encodeURIComponent(id)}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        setAdminErrorKey('gb.adminErrDelete');
        return;
      }
      await Promise.all([fetchAdminEntries(adminToken), fetchPublicEntries()]);
    } catch {
      setAdminErrorKey('gb.adminErrNetwork');
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = adminEntries.filter((e) => e.status === 'pending').length;
  const approvedCount = adminEntries.filter((e) => e.status === 'approved').length;
  const filteredAdmin = adminEntries.filter(
    (e) => adminFilter === 'all' || e.status === adminFilter
  );

  const countLabel = loading
    ? t('gb.loadingCount', '读取中…')
    : entries.length === 1
      ? t('gb.countOne', '1 条留言')
      : t('gb.count', '{n} 条留言').replace('{n}', String(entries.length));

  const renderMoodLabel = (rawMood: string) => {
    const key = MOOD_KEY_MAP[rawMood];
    return key ? t(key, rawMood) : rawMood;
  };

  const resolvedError = errorKey
    ? t(errorKey).replace('{max}', String(maxLength))
    : '';

  return (
    <div className="guestbook-shell">
      <div className="guestbook-layout">
        <section className="guestbook-form-card" aria-labelledby="gb-form-title">
          <div className="guestbook-card-head">
            <h2 id="gb-form-title">{t('gb.formTitle', '写一条留言')}</h2>
          </div>
          <p className="guestbook-hint">
            {t('gb.hint', '留言审核后公开；直接联系可加 QQ ')}
            <strong className="tabular">{qq}</strong>
            {t('gb.hintSuffix', '。')}
          </p>

          <form className="guestbook-form" onSubmit={handleSubmit} noValidate>
            {/* Hidden anti-spam honeypot */}
            <div className="guestbook-hp" aria-hidden="true">
              <label>
                Leave this field empty
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </label>
            </div>

            <div className="guestbook-row">
              <label className="guestbook-field">
                <span>{t('gb.nicknameLabel', '昵称 *')}</span>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={t('gb.nicknamePlaceholder', '怎么称呼你')}
                  maxLength={24}
                  required
                />
              </label>

              <label className="guestbook-field">
                <span>{t('gb.siteLabel', '主页 / 站点（可选）')}</span>
                <input
                  type="url"
                  value={site}
                  onChange={(e) => setSite(e.target.value)}
                  placeholder={t('gb.sitePlaceholder', 'https://...')}
                  maxLength={120}
                />
              </label>
            </div>

            <div
              className="guestbook-moods"
              role="group"
              aria-label={t('gb.moodGroupAria', '留言标签')}
            >
              {MOOD_ITEMS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`gb-mood-chip ${mood === item.value ? 'is-active' : ''}`}
                  onClick={() => setMood(item.value)}
                  aria-pressed={mood === item.value}
                >
                  {t(item.key, item.value)}
                </button>
              ))}
            </div>

            <label className="guestbook-field">
              <span className="guestbook-label-line">
                <span>{t('gb.contentLabel', '留言内容 *')}</span>
                <em className="tabular">
                  {content.length} / {maxLength}
                </em>
              </span>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t(
                  'gb.contentPlaceholder',
                  '路过留个脚印、催更、交换友链或者随便聊聊都可以。'
                )}
                rows={4}
                maxLength={maxLength}
                required
              />
            </label>

            {resolvedError && (
              <p className="guestbook-feedback is-error" role="alert">
                {resolvedError}
              </p>
            )}
            {noticeActive && (
              <p className="guestbook-feedback is-ok" role="status">
                {t('gb.pendingNotice', '留言已收到，审核通过后即会公开显示。')}
              </p>
            )}

            <div className="guestbook-submit-row">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? t('gb.submitting', '正在投递…') : t('gb.submit', '留在云间')}
              </button>
            </div>
          </form>
        </section>

        <section className="guestbook-list-wrap" aria-labelledby="gb-list-title">
          <div className="guestbook-list-head">
            <h2 id="gb-list-title">{t('gb.listTitle', '云间留言')}</h2>
            <div className="guestbook-list-tools">
              <span className="tabular">{countLabel}</span>
            </div>
          </div>

          {loading ? (
            <div className="guestbook-card guestbook-empty">
              <p>{t('gb.loadingList', '正在翻阅云间来信…')}</p>
            </div>
          ) : loadErrorKey ? (
            <div className="guestbook-card guestbook-empty">
              <p>{t(loadErrorKey)}</p>
              <button
                type="button"
                className="guestbook-retry-btn"
                onClick={() => void fetchPublicEntries()}
              >
                {t('gb.retry', '重新加载')}
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="guestbook-card guestbook-empty">
              <p>{t('gb.emptyTitle', '还没有公开留言。')}</p>
              <span>{t('gb.emptyDesc', '欢迎写下第一条，审核通过后就会出现在这里。')}</span>
            </div>
          ) : (
            <ol className="guestbook-list">
              {entries.map((entry) => (
                <li key={entry.id} className="guestbook-card guestbook-item">
                  <div className="guestbook-item-head">
                    <div className="guestbook-author">
                      <strong>
                        {entry.site ? (
                          <a href={entry.site} target="_blank" rel="noopener noreferrer">
                            {entry.nickname} ↗
                          </a>
                        ) : (
                          entry.nickname
                        )}
                      </strong>
                      <span className="guestbook-mood-tag">{renderMoodLabel(entry.mood)}</span>
                    </div>
                    <div className="guestbook-item-meta">
                      <time className="tabular" dateTime={entry.createdAt}>
                        {formatDate(entry.createdAt, lang)}
                      </time>
                    </div>
                  </div>
                  <p className="guestbook-content">{entry.content}</p>
                  {entry.reply && (
                    <div className="guestbook-reply">
                      <span className="guestbook-reply-label">{t('gb.replyLabel', '站长回复')}</span>
                      <p>{entry.reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {/* Owner Moderation Modal (Opened ONLY via /guestbook?admin=1 — always centered in viewport) */}
      {adminOpen && (
        <div
          className="gb-admin-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gb-admin-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <section className="guestbook-admin-panel guestbook-card">
            <div className="guestbook-card-head">
              <h2 id="gb-admin-title">{t('gb.adminTitle', '站长留言审核')}</h2>
              <div className="guestbook-admin-head-actions">
                {adminAuthed && (
                  <>
                    <button
                      type="button"
                      className="guestbook-mini-btn"
                      onClick={() => void fetchAdminEntries(adminToken)}
                      disabled={adminLoading}
                    >
                      {t('gb.adminRefresh', '刷新')}
                    </button>
                    <button
                      type="button"
                      className="guestbook-mini-btn"
                      onClick={handleAdminLogout}
                    >
                      {t('gb.adminLogout', '退出登录')}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="guestbook-mini-btn"
                  onClick={() => setAdminOpen(false)}
                >
                  {t('gb.adminClose', '收起审核')}
                </button>
              </div>
            </div>

            {!adminAuthed ? (
              <form className="guestbook-admin-login" onSubmit={handleAdminLogin}>
                <input
                  ref={tokenInputRef}
                  type="password"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder={t('gb.adminTokenPlaceholder', '输入站长审核口令')}
                  autoComplete="current-password"
                />
                <button type="submit" className="btn-primary" disabled={adminLoading}>
                  {adminLoading
                    ? t('gb.adminLoggingIn', '验证中…')
                    : t('gb.adminLoginBtn', '进入审核')}
                </button>
                {adminErrorKey && (
                  <p className="guestbook-feedback is-error">{t(adminErrorKey)}</p>
                )}
              </form>
            ) : (
              <div className="guestbook-admin-body">
                <div
                  className="guestbook-moods"
                  role="group"
                  aria-label={t('gb.adminFilterAria', '按审核状态筛选')}
                >
                  <button
                    type="button"
                    className={`gb-mood-chip ${adminFilter === 'pending' ? 'is-active' : ''}`}
                    aria-pressed={adminFilter === 'pending'}
                    onClick={() => setAdminFilter('pending')}
                  >
                    {t('gb.adminPending', '待审核')} ({pendingCount})
                  </button>
                  <button
                    type="button"
                    className={`gb-mood-chip ${adminFilter === 'approved' ? 'is-active' : ''}`}
                    aria-pressed={adminFilter === 'approved'}
                    onClick={() => setAdminFilter('approved')}
                  >
                    {t('gb.adminApproved', '已通过')} ({approvedCount})
                  </button>
                  <button
                    type="button"
                    className={`gb-mood-chip ${adminFilter === 'all' ? 'is-active' : ''}`}
                    aria-pressed={adminFilter === 'all'}
                    onClick={() => setAdminFilter('all')}
                  >
                    {t('gb.adminAll', '全部')} ({adminEntries.length})
                  </button>
                </div>

                {adminErrorKey && (
                  <p className="guestbook-feedback is-error">{t(adminErrorKey)}</p>
                )}

                {filteredAdmin.length === 0 ? (
                  <p className="guestbook-admin-empty">
                    {t('gb.adminEmpty', '这个分类下暂时没有留言。')}
                  </p>
                ) : (
                  <ol className="guestbook-list">
                    {filteredAdmin.map((entry) => {
                      const isBusy = busyId === entry.id;
                      return (
                        <li key={entry.id} className="guestbook-admin-item">
                          <div className="guestbook-item-head">
                            <div className="guestbook-author">
                              <strong>{entry.nickname}</strong>
                              <span className="guestbook-mood-tag">
                                {renderMoodLabel(entry.mood)}
                              </span>
                              <span className={`guestbook-status-pill is-${entry.status}`}>
                                {entry.status === 'approved'
                                  ? t('gb.adminStatusApproved', '已公开')
                                  : t('gb.adminStatusPending', '待审核')}
                              </span>
                            </div>
                            <time
                              className="tabular guestbook-item-meta"
                              dateTime={entry.createdAt}
                            >
                              {formatDate(entry.createdAt, lang)}
                            </time>
                          </div>

                          {entry.site && (
                            <p className="guestbook-admin-site">
                              {t('gb.adminSitePrefix', '站点：')}
                              <a href={entry.site} target="_blank" rel="noopener noreferrer">
                                {entry.site}
                              </a>
                            </p>
                          )}
                          <p className="guestbook-content">{entry.content}</p>

                          <div className="guestbook-admin-reply-row">
                            <input
                              type="text"
                              value={replyDrafts[entry.id] ?? ''}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({ ...prev, [entry.id]: e.target.value }))
                              }
                              placeholder={t('gb.adminReplyPlaceholder', '写一句站长回复（可选）')}
                              maxLength={500}
                            />
                            <div className="guestbook-admin-actions">
                              {entry.status !== 'approved' ? (
                                <button
                                  type="button"
                                  className="guestbook-action-btn is-approve"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleAdminPatch(entry.id, {
                                      status: 'approved',
                                      reply: replyDrafts[entry.id] ?? '',
                                    })
                                  }
                                >
                                  {t('gb.adminApprove', '通过并展示')}
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    className="guestbook-action-btn"
                                    disabled={isBusy}
                                    onClick={() =>
                                      void handleAdminPatch(entry.id, {
                                        reply: replyDrafts[entry.id] ?? '',
                                      })
                                    }
                                  >
                                    {t('gb.adminSaveReply', '保存回复')}
                                  </button>
                                  <button
                                    type="button"
                                    className="guestbook-action-btn"
                                    disabled={isBusy}
                                    onClick={() =>
                                      void handleAdminPatch(entry.id, { status: 'pending' })
                                    }
                                  >
                                    {t('gb.adminUnpublish', '撤回待审')}
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                className="guestbook-action-btn is-danger"
                                disabled={isBusy}
                                onClick={() => void handleAdminDelete(entry.id)}
                              >
                                {t('gb.adminDelete', '删除')}
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
