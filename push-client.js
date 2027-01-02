(() => {
  const cfg = window.YBH_PUSH_CONFIG;
  if (!cfg?.client || !cfg?.edgeUrl) return;
  const toBytes = value => {
    const padded = value + "=".repeat((4 - value.length % 4) % 4);
    const raw = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  };
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "🔔 Activar notificaciones";
  button.setAttribute("aria-label", "Activar notificaciones push");
  button.id = "ybh-push-activate";
  Object.assign(button.style, {
    position: "fixed", right: "14px", bottom: "76px", zIndex: "2147483000",
    padding: "12px 16px", borderRadius: "24px", border: "1px solid #d6b45c",
    background: "#111827", color: "#f5d477", fontWeight: "700",
    boxShadow: "0 5px 22px #0008", cursor: "pointer", fontSize: "13px",
    lineHeight: "1.25", display: "block", visibility: "visible", opacity: "1"
  });
  const mount = () => {
    if (document.body && !button.isConnected) document.body.appendChild(button);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();

  button.addEventListener("click", async () => {
    const original = button.textContent;
    button.disabled = true;
    button.textContent = "Activando…";
    try {
      if (!("Notification" in window)) throw new Error("Este navegador no admite notificaciones push. Abre YOUR BRIDGE HOME en Chrome.");
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) throw new Error("Este navegador o modo de navegación no admite notificaciones push. Usa Chrome y comprueba que no estés en modo incógnito.");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("No se concedió permiso para las notificaciones. Revisa los permisos del sitio en Chrome.");
      let { data: { user }, error: userError } = await cfg.client.auth.getUser();
      if (!user) {
        // YOUR BRIDGE HOME permite participación anónima: crear una identidad
        // segura por navegador para registrar este dispositivo sin entrar como administrador.
        const anonymous = await cfg.client.auth.signInAnonymously({
          options: { data: { source: "ybh_push_subscription" } }
        });
        if (anonymous.error || !anonymous.data?.user) {
          throw new Error("No se pudo crear la sesión segura del dispositivo. Comprueba que el acceso anónimo esté habilitado en Supabase e inténtalo de nuevo.");
        }
        user = anonymous.data.user;
      }
      const keyResponse = await fetch(cfg.edgeUrl, { method: "GET" });
      if (!keyResponse.ok) throw new Error("No se pudo obtener la configuración de notificaciones. Inténtalo más tarde.");
      const { vapid_public: vapidPublic } = await keyResponse.json();
      if (!vapidPublic) throw new Error("La clave pública de notificaciones no está disponible.");
      const registration = await navigator.serviceWorker.register(cfg.serviceWorker || "./sw.js", { scope: "./" });
      await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(vapidPublic) });
      const sub = subscription.toJSON();
      const { error: saveError } = await cfg.client.from("push_subscriptions").upsert({
        user_id: user.id, endpoint: sub.endpoint, app_id: "ybh", p256dh: sub.keys?.p256dh,
        auth: sub.keys?.auth, user_agent: navigator.userAgent
      }, { onConflict: "endpoint" });
      if (saveError) throw saveError;
      button.textContent = "✓ Notificaciones activadas";
      button.style.background = "#173b2b";
      button.style.color = "#c8f7d8";
      button.disabled = false;
    } catch (error) {
      alert(error?.message || "No se pudieron activar las notificaciones.");
      button.textContent = original;
      button.disabled = false;
    }
  });
})();