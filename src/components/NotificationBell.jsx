import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  fetchNotificationUnreadCount,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from "../lib/api";

function relativeTime(value) {
  if (!value) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString();
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [visibleCount, setVisibleCount] = useState(8);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pos, setPos] = useState(null);

  const loadUnreadCount = async () => {
    try {
      const data = await fetchNotificationUnreadCount();
      setUnreadCount(data.count || 0);
    } catch {
      setUnreadCount(0);
    }
  };

  const loadNotifications = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchNotifications({ limit: 30 });
      setNotifications(data.notifications || []);
      setVisibleCount(8);
    } catch {
      setError("Could not load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUnreadCount();
    const onFocus = () => loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 60000);
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  useEffect(() => {
    if (open) {
      loadNotifications();
      loadUnreadCount();
    }
  }, [open]);

  useLayoutEffect(() => {
    if (!open || typeof window === "undefined") return undefined;
    const updatePos = () => {
      if (window.innerWidth <= 768) {
        setPos({ mobile: true });
        return;
      }
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const right = Math.max(16, window.innerWidth - rect.right);
      const top = rect.bottom + 10;
      setPos({ mobile: false, top, right });
    };
    updatePos();
    window.addEventListener("resize", updatePos);
    window.addEventListener("scroll", updatePos, true);
    return () => {
      window.removeEventListener("resize", updatePos);
      window.removeEventListener("scroll", updatePos, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (event) => {
      const insideBtn = buttonRef.current?.contains(event.target);
      const insidePanel = panelRef.current?.contains(event.target);
      if (!insideBtn && !insidePanel) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const readAll = async () => {
    await markAllNotificationsRead();
    setNotifications((items) =>
      items.map((item) => ({
        ...item,
        read_at: item.read_at || new Date().toISOString()
      }))
    );
    setUnreadCount(0);
  };

  const openNotification = async (notification) => {
    if (!notification.read_at) {
      const updated = await markNotificationRead(notification.id);
      setNotifications((items) =>
        items.map((item) => (item.id === notification.id ? updated : item))
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    }

    setOpen(false);
    if (notification.action_url) navigate(notification.action_url);
  };

  const panelNode =
    open && typeof document !== "undefined"
      ? createPortal(
          <>
            {pos?.mobile && (
              <div
                className="notif-mobile-backdrop"
                onClick={() => setOpen(false)}
                aria-hidden="true"
              />
            )}
            <section
              ref={panelRef}
              className={`notif-panel notif-portal ${pos?.mobile ? "is-mobile" : ""}`}
              style={
                pos?.mobile
                  ? undefined
                  : {
                      position: "fixed",
                      top: `${pos?.top ?? 68}px`,
                      right: `${pos?.right ?? 24}px`
                    }
              }
              aria-label="Notifications"
            >
              <header className="notif-head">
                <div className="notif-head-title">
                  <h2>Notifications</h2>
                  {unreadCount > 0 && (
                    <span className="notif-unread-pill">{unreadCount} new</span>
                  )}
                </div>
                <button
                  type="button"
                  className="notif-read-all"
                  onClick={readAll}
                  disabled={!unreadCount}
                >
                  Mark all read
                </button>
              </header>

              {loading && <div className="notif-state">Loading updates...</div>}

              {!loading && error && (
                <div className="notif-state">
                  <p>{error}</p>
                  <button type="button" onClick={loadNotifications}>
                    Retry
                  </button>
                </div>
              )}

              {!loading && !error && notifications.length === 0 && (
                <div className="notif-empty">
                  <strong>You are all caught up.</strong>
                  <span>Deal alerts, payment updates, and brand briefs will appear here.</span>
                </div>
              )}

              {!loading && !error && notifications.length > 0 && (
                <div className="notif-list">
                  {notifications.slice(0, visibleCount).map((notification) => (
                    <button
                      type="button"
                      key={notification.id}
                      className={`notif-item ${notification.read_at ? "" : "unread"}`}
                      onClick={() => openNotification(notification)}
                    >
                      <span className="notif-dot" aria-hidden="true" />
                      <span className="notif-body">
                        <span className="notif-row-top">
                          <strong>{notification.title}</strong>
                          <small>{relativeTime(notification.created_at)}</small>
                        </span>
                        <em>{notification.message}</em>
                        {notification.action_url && (
                          <span className="notif-view-tag">View -&gt;</span>
                        )}
                      </span>
                    </button>
                  ))}
                  {notifications.length > visibleCount && (
                    <button
                      type="button"
                      className="notif-more"
                      onClick={() => setVisibleCount((c) => c + 10)}
                    >
                      Show more notifications
                    </button>
                  )}
                </div>
              )}
            </section>
          </>,
          document.body
        )
      : null;

  return (
    <div className="notif-wrap">
      <button
        ref={buttonRef}
        className="notif-bell"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={unreadCount ? `${unreadCount} unread notifications` : "Notifications"}
        aria-expanded={open}
      >
        <span aria-hidden="true">🔔</span>
        {unreadCount > 0 && <strong>{unreadCount > 99 ? "99+" : unreadCount}</strong>}
      </button>
      {panelNode}
    </div>
  );
}
