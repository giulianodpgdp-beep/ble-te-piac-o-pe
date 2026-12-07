self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data.json(); } catch (x) {}
  var t = d.title || "Liga Barz: Golden Era";
  var o = { body: d.body || "", icon: "icon-192.png", badge: "icon-192.png" };
  if (isChat(t)) o.actions = [{ action: "reply", type: "text", title: "Rispondi", placeholder: "Scrivi in chat…" }];
  e.waitUntil(self.registration.showNotification(t, o));
});
function isChat(t) { return /^(💬|📣 .* ti ha citato)/.test(t || ""); }
function creds() {
  return new Promise(function (ok) {
    try {
      var r = indexedDB.open("ble", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("kv"); };
      r.onerror = function () { ok(null); };
      r.onsuccess = function () {
        try {
          var g = r.result.transaction("kv").objectStore("kv").get("me");
          g.onsuccess = function () { ok(g.result || null); };
          g.onerror = function () { ok(null); };
        } catch (x) { ok(null); }
      };
    } catch (x) { ok(null); }
  });
}
var SB = "https://rjvuhvrjibeutjmfccnz.supabase.co";
var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqdnVodnJqaWJldXRqbWZjY256Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMwMzU3NDksImV4cCI6MjEwODYxMTc0OX0.UdQUYnghDiuih8sNaWbdkJipM4dkFWIIAhg0ZeL-C-M";
function sendReply(text) {
  return creds().then(function (me) {
    if (!me || !me.name || !me.pin) throw new Error("login");
    return fetch(SB + "/rest/v1/rpc/ble_send_chat", {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_name: me.name, p_pin: me.pin, p_body: text })
    }).then(function (r) { if (!r.ok) throw new Error("http"); });
  });
}
function goFor(t) {
  t = t || "";
  if (/Decreto/.test(t)) return "chat";
  if (/Comitato|Sentenza/.test(t)) return "comitato";
  if (/intelligenza/i.test(t)) return "iq";
  if (/Scambio del giorno/.test(t)) return "giorno";
  if (/scambio|proposta/i.test(t)) return "scambi";
  if (/pietra/i.test(t)) return "gold";
  if (/Offes/.test(t)) return "ins";
  if (/^(💬|📣 .* ti ha citato)/.test(t)) return "chat";
  if (/suggerimento/i.test(t)) return "sug";
  if (/Pronostici|Partita finita/.test(t)) return "play";
  return "home";
}
self.addEventListener("notificationclick", function (e) {
  var go = goFor(e.notification.title);
  e.notification.close();
  var txt = (e.reply || "").trim();
  if (e.action === "reply" && txt) {
    e.waitUntil(sendReply(txt).then(function () {
      return self.registration.showNotification("Inviato in chat ✅", { body: txt.slice(0, 120), icon: "icon-192.png", tag: "ble-reply", silent: true });
    }).catch(function () {
      return self.registration.showNotification("Messaggio non inviato", { body: "Apri l'app e riprova: " + txt.slice(0, 100), icon: "icon-192.png", tag: "ble-reply" });
    }).then(function () {
      return new Promise(function (r) { setTimeout(r, 3000); });
    }).then(function () {
      return self.registration.getNotifications({ tag: "ble-reply" }).then(function (l) { l.forEach(function (n) { n.close(); }); });
    }));
    return;
  }
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) {
      if ("focus" in l[i]) { try { l[i].postMessage({ go: go }); } catch (x) {} return l[i].focus(); }
    }
    return self.clients.openWindow("./?vai=" + go);
  }));
});
