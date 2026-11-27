"use client";

import { useEffect, useState } from "react";
import { saveSubscription, removeSubscription } from "@/app/actions/push";

type Gjendja = "duke-u-kontrolluar" | "nuk-mbeshtetet" | "joaktiv" | "aktiv" | "bllokuar";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export default function NjoftimeButoni() {
  const [gjendja, setGjendja] = useState<Gjendja>("duke-u-kontrolluar");
  const [mesazhi, setMesazhi] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function kontrollo() {
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        if (!cancelled) setGjendja("nuk-mbeshtetet");
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setGjendja("bllokuar");
        return;
      }
      try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (!cancelled) setGjendja(sub ? "aktiv" : "joaktiv");
      } catch {
        if (!cancelled) setGjendja("joaktiv");
      }
    }

    kontrollo();
    return () => {
      cancelled = true;
    };
  }, []);

  async function aktivizo() {
    setMesazhi("");
    const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!key) {
      setMesazhi("Mungon celesi publik VAPID.");
      return;
    }
    const leja = await Notification.requestPermission();
    if (leja !== "granted") {
      setGjendja(leja === "denied" ? "bllokuar" : "joaktiv");
      return;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
      const json = sub.toJSON();
      const p256dh = json.keys?.p256dh;
      const authKey = json.keys?.auth;
      if (!p256dh || !authKey) throw new Error("keys");
      const r = await saveSubscription({ endpoint: sub.endpoint, p256dh, auth: authKey });
      if (!r.ok) {
        await sub.unsubscribe();
        throw new Error("save");
      }
      setGjendja("aktiv");
    } catch {
      setMesazhi("Nuk u aktivizuan njoftimet. Provo perseri.");
    }
  }

  async function caktivizo() {
    setMesazhi("");
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await removeSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
      setGjendja("joaktiv");
    } catch {
      setMesazhi("Nuk u caktivizuan njoftimet. Provo perseri.");
    }
  }

  const btn = "border rounded-lg px-3 py-2";

  return (
    <div className="mt-3">
      {gjendja === "nuk-mbeshtetet" && (
        <p className="text-sm opacity-70">Ky browser nuk i mbeshtet njoftimet.</p>
      )}
      {gjendja === "bllokuar" && (
        <p className="text-sm opacity-70">
          Njoftimet jane bllokuar. Lejoji ne cilesimet e browserit.
        </p>
      )}
      {gjendja === "joaktiv" && (
        <button type="button" onClick={aktivizo} className={btn}>
          Aktivizo njoftimet
        </button>
      )}
      {gjendja === "aktiv" && (
        <button type="button" onClick={caktivizo} className={btn}>
          Caktivizo njoftimet
        </button>
      )}
      {mesazhi && (
        <p role="alert" className="mt-2 text-red-500">
          {mesazhi}
        </p>
      )}
    </div>
  );
}