"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type NotificationItem = {
  id: number;
  title: string;
  message: string;
  href: string;
  is_read: boolean;
  created_at: string;
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const panel = useRef<HTMLDivElement>(null);

  async function load() {
    try {
      const response = await fetch("/api/notifications", { cache: "no-store" });
      const data = await response.json();
      setItems(data.notifications ?? []);
      setUnread(data.unread ?? 0);
    } catch {
      setItems([]);
      setUnread(0);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function initialLoad() {
      try {
        const response = await fetch("/api/notifications", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!cancelled) {
          setItems(data.notifications ?? []);
          setUnread(data.unread ?? 0);
        }
      } catch {
        if (!cancelled) {
          setItems([]);
          setUnread(0);
        }
      }
    }
    initialLoad();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") initialLoad();
    }, 10000);

    function onVisibilityChange() {
      if (document.visibilityState === "visible") initialLoad();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    function close(event: MouseEvent) {
      if (panel.current && !panel.current.contains(event.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  async function readAll() {
    setItems((current) => current.map((item) => ({ ...item, is_read: true })));
    setUnread(0);
    try {
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "read-all" }),
      });
    } catch {
      // if it fails, load() below brings back the real state
    }
    await load();
  }

  async function readOne(item: NotificationItem) {
    setOpen(false);
    if (item.is_read) return;

    setItems((current) =>
      current.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)),
    );
    setUnread((value) => Math.max(0, value - 1));

    try {
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
    } catch {
      // the next refresh will correct the number if the request failed
    }
  }

  return (
    <div className="notification-bell" ref={panel}>
      <button
        type="button"
        className="notification-button"
        aria-label="Njoftimet"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 20h4" />
        </svg>
        {unread > 0 && (
          <span className="notification-badge">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="notification-panel">
          <div className="notification-header">
            <strong>Njoftimet</strong>
            {unread > 0 && (
              <button type="button" onClick={readAll}>
                Shëno të gjitha
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p className="notification-empty">Nuk ka njoftime.</p>
          ) : (
            <div className="notification-list">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => readOne(item)}
                  className={`notification-item${item.is_read ? "" : " is-unread"}`}
                >
                  <div className="notification-dot" />
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                    <time>
                      {new Date(item.created_at).toLocaleString("sq-AL")}
                    </time>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
