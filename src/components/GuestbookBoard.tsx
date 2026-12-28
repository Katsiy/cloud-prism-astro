import { useCallback, useEffect, useState, type FormEvent } from 'react';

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

const MOODS = ['打个招呼', '返图/约拍', '交换友链', '碎碎念'];
const ADMIN_SESSION_KEY = 'cloud-prism-gb-admin-token';
const API_BASE = (import.meta.env.PUBLIC_API_BASE || '').replace(/\/+$/, '');
const apiUrl = (path: string) => `${API_BASE}${path}`;

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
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
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Public form state
  const [nickname, setNickname] = useState('');
  const [site, setSite] = useState('');
  const [mood, setMood] = useState(MOODS[0]);
  const [content, setContent] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Owner moderation state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminEntries, setAdminEntries] = useState<GuestbookEntry[]>([]);
  const [adminFilter, setAdminFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchPublicEntries = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(apiUrl('/api/guestbook'), { cache: 'no-store' });
      const data = (await res.json()) as { entries?: GuestbookEntry[]; error?: string };
      if (!res.ok) {
        setLoadError(data.error || '暂时无法加载留言，请稍后再试。');
        return;
      }
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch {
      setLoadError('网络连接异常，暂时无法加载留言。');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAdminEntries = useCallback(async (token: string) => {
    setAdminLoading(true);
    setAdminError('');
    try {
      const res = await fetch(apiUrl('/api/guestbook/admin'), {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = (await res.json()) as { entries?: GuestbookEntry[]; error?: string };
      if (!res.ok) {
        setAdminAuthed(false);
        setAdminError(data.error || '口令不正确。');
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
      setAdminError('连接审核接口失败，请稍后重试。');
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
      }
      if (savedToken) {
        setTokenInput(savedToken);
        if (params.get('admin') === '1') {
          void fetchAdminEntries(savedToken);
        }
      }
    } catch {}
  }, [fetchPublicEntries, fetchAdminEntries]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const cleanName = nickname.trim();
    const cleanContent = content.trim();
    if (!cleanName) {
      setError('请先写个昵称吧。');
      return;
    }
    if (!cleanContent) {
      setError('留言内容还空着呢。');
      return;
    }
    if (cleanContent.length > maxLength) {
      setError(`留言请控制在 ${maxLength} 字以内。`);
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
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || '提交失败，请稍后再试。');
        return;
      }
      setContent('');
      setNotice(data.message || '留言已收到，会在站长审核通过后公开展示 ✦');
      if (adminAuthed && adminToken) {
        void fetchAdminEntries(adminToken);
      }
    } catch {
      setError('网络似乎有点问题，提交失败了，请稍后再试。');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminLogin = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) {
      setAdminError('请输入站长审核口令。');
      return;
    }
    await fetchAdminEntries(trimmed);
  };

  const handleAdminLogout = () => {
    setAdminAuthed(false);
    setAdminToken('');
    setAdminEntries([]);
    setAdminError('');
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {}
  };

  const handleAdminPatch = async (id: string, payload: { status?: 'approved' | 'pending'; reply?: string }) => {
    if (!adminToken) return;
    setBusyId(id);
    setAdminError('');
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
        const data = (await res.json()) as { error?: string };
        setAdminError(data.error || '操作失败。');
        return;
      }
      await Promise.all([fetchAdminEntries(adminToken), fetchPublicEntries()]);
    } catch {
      setAdminError('网络异常，操作失败。');
    } finally {
      setBusyId(null);
    }
  };

  const handleAdminDelete = async (id: string) => {
    if (!adminToken) return;
    setBusyId(id);
    setAdminError('');
    try {
      const res = await fetch(apiUrl(`/api/guestbook/admin?id=${encodeURIComponent(id)}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setAdminError(data.error || '删除失败。');
        return;
      }
      await Promise.all([fetchAdminEntries(adminToken), fetchPublicEntries()]);
    } catch {
      setAdminError('网络异常，删除失败。');
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = adminEntries.filter((e) => e.status === 'pending').length;
  const approvedCount = adminEntries.filter((e) => e.status === 'approved').length;
  const filteredAdmin = adminEntries.filter((e) => adminFilter === 'all' || e.status === adminFilter);

  return (
    <div className="guestbook-shell">
      <div className="guestbook-layout">
        <section className="guestbook-form-card" aria-labelledby="gb-form-title">
          <div className="guestbook-card-head">
            <h2 id="gb-form-title">写一条留言</h2>
            <span className="guestbook-badge">审核后展示</span>
          </div>
          <p className="guestbook-hint">
            留言提交后会先交由站长审核，通过后即会出现在右侧；想直接联系也可以复制 QQ{' '}
            <strong className="tabular">{qq}</strong>。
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
                <span>昵称 *</span>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="怎么称呼你"
                  maxLength={24}
                  required
                />
              </label>

              <label className="guestbook-field">
                <span>主页 / 站点（可选）</span>
                <input
                  type="url"
                  value={site}
                  onChange={(e) => setSite(e.target.value)}
                  placeholder="https://..."
                  maxLength={120}
                />
              </label>
            </div>

            <div className="guestbook-moods" role="group" aria-label="留言标签">
              {MOODS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`filter-pill ${mood === item ? 'is-active' : ''}`}
                  onClick={() => setMood(item)}
                  aria-pressed={mood === item}
                >
                  {item}
                </button>
              ))}
            </div>

            <label className="guestbook-field">
              <span className="guestbook-label-line">
                <span>留言内容 *</span>
                <em className="tabular">
                  {content.length} / {maxLength}
                </em>
              </span>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="路过留个脚印、催更、交换友链或者随便聊聊都可以。"
                rows={4}
                maxLength={maxLength}
                required
              />
            </label>

            {error && (
              <p className="guestbook-feedback is-error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="guestbook-feedback is-ok" role="status">
                {notice}
              </p>
            )}

            <div className="guestbook-submit-row">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? '正在投递…' : '留在云间'}
              </button>
            </div>
          </form>
        </section>

        <section className="guestbook-list-wrap" aria-labelledby="gb-list-title">
          <div className="guestbook-list-head">
            <h2 id="gb-list-title">云间留言</h2>
            <div className="guestbook-list-tools">
              <span className="tabular">{loading ? '读取中…' : `${entries.length} 条留言`}</span>
              <button
                type="button"
                className="guestbook-admin-toggle"
                onClick={() => {
                  const next = !adminOpen;
                  setAdminOpen(next);
                  if (next && !adminAuthed && tokenInput) {
                    void fetchAdminEntries(tokenInput);
                  }
                }}
              >
                {adminOpen ? '收起审核' : '站长审核'}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="guestbook-card guestbook-empty">
              <p>正在翻阅云间来信…</p>
            </div>
          ) : loadError ? (
            <div className="guestbook-card guestbook-empty">
              <p>{loadError}</p>
              <button type="button" className="guestbook-retry-btn" onClick={() => void fetchPublicEntries()}>
                重新加载
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="guestbook-card guestbook-empty">
              <p>还没有公开留言。</p>
              <span>欢迎写下第一条，审核通过后就会出现在这里。</span>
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
                      <span className="guestbook-mood-tag">{entry.mood}</span>
                    </div>
                    <div className="guestbook-item-meta">
                      <time className="tabular" dateTime={entry.createdAt}>
                        {formatDate(entry.createdAt)}
                      </time>
                    </div>
                  </div>
                  <p className="guestbook-content">{entry.content}</p>
                  {entry.reply && (
                    <div className="guestbook-reply">
                      <span className="guestbook-reply-label">✦ 站长回复</span>
                      <p>{entry.reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {adminOpen && (
        <section className="guestbook-admin-panel guestbook-card" aria-labelledby="gb-admin-title">
          <div className="guestbook-card-head">
            <h2 id="gb-admin-title">站长留言审核</h2>
            {adminAuthed && (
              <div className="guestbook-admin-head-actions">
                <button
                  type="button"
                  className="guestbook-mini-btn"
                  onClick={() => void fetchAdminEntries(adminToken)}
                  disabled={adminLoading}
                >
                  刷新
                </button>
                <button type="button" className="guestbook-mini-btn" onClick={handleAdminLogout}>
                  退出登录
                </button>
              </div>
            )}
          </div>

          {!adminAuthed ? (
            <form className="guestbook-admin-login" onSubmit={handleAdminLogin}>
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="输入站长审核口令"
                autoComplete="current-password"
              />
              <button type="submit" className="btn-primary" disabled={adminLoading}>
                {adminLoading ? '验证中…' : '进入审核'}
              </button>
              {adminError && <p className="guestbook-feedback is-error">{adminError}</p>}
            </form>
          ) : (
            <div className="guestbook-admin-body">
              <div className="guestbook-moods" role="tablist" aria-label="按审核状态筛选">
                <button
                  type="button"
                  role="tab"
                  className={`filter-pill ${adminFilter === 'pending' ? 'is-active' : ''}`}
                  onClick={() => setAdminFilter('pending')}
                >
                  待审核 ({pendingCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`filter-pill ${adminFilter === 'approved' ? 'is-active' : ''}`}
                  onClick={() => setAdminFilter('approved')}
                >
                  已通过 ({approvedCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`filter-pill ${adminFilter === 'all' ? 'is-active' : ''}`}
                  onClick={() => setAdminFilter('all')}
                >
                  全部 ({adminEntries.length})
                </button>
              </div>

              {adminError && <p className="guestbook-feedback is-error">{adminError}</p>}

              {filteredAdmin.length === 0 ? (
                <p className="guestbook-admin-empty">这个分类下暂时没有留言。</p>
              ) : (
                <ol className="guestbook-list">
                  {filteredAdmin.map((entry) => {
                    const isBusy = busyId === entry.id;
                    return (
                      <li key={entry.id} className="guestbook-admin-item">
                        <div className="guestbook-item-head">
                          <div className="guestbook-author">
                            <strong>{entry.nickname}</strong>
                            <span className="guestbook-mood-tag">{entry.mood}</span>
                            <span className={`guestbook-status-pill is-${entry.status}`}>
                              {entry.status === 'approved' ? '已公开' : '待审核'}
                            </span>
                          </div>
                          <time className="tabular guestbook-item-meta" dateTime={entry.createdAt}>
                            {formatDate(entry.createdAt)}
                          </time>
                        </div>

                        {entry.site && (
                          <p className="guestbook-admin-site">
                            站点：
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
                            placeholder="写一句站长回复（可选）"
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
                                通过并展示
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
                                  保存回复
                                </button>
                                <button
                                  type="button"
                                  className="guestbook-action-btn"
                                  disabled={isBusy}
                                  onClick={() => void handleAdminPatch(entry.id, { status: 'pending' })}
                                >
                                  撤回待审
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              className="guestbook-action-btn is-danger"
                              disabled={isBusy}
                              onClick={() => void handleAdminDelete(entry.id)}
                            >
                              删除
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
      )}
    </div>
  );
}
