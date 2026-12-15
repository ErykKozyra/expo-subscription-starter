// Example for remote push (features.remotePush): sends a localized test message to the CALLER's own devices through
// the Expo Push Service (https://docs.expo.dev/push-notifications/sending-notifications/) and deletes tokens that
// Expo reports as invalid. Copy it for real messages and change who may trigger it: here it is the signed-in user
// for their own tokens, and the user id comes only from the verified token (see ../_shared/auth.ts).
// Turn on Expo's enhanced push security (expo.dev, Settings, Access tokens) and set that Expo access token as
// the EXPO_ACCESS_TOKEN secret: Expo then refuses pushes without it (UNAUTHORIZED), so a leaked
// push token alone cannot be used to send. Without the secret the header is left out.
import { json, userFunction } from '../_shared/auth.ts';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const CHUNK = 100; // the Expo Push Service accepts at most 100 messages per request
const ACCESS_TOKEN = Deno.env.get('EXPO_ACCESS_TOKEN');
const HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
  ...(ACCESS_TOKEN ? { Authorization: `Bearer ${ACCESS_TOKEN}` } : {}),
};

// One text per shipped language, picked with the language stored next to each token (en is the fallback).
const TEXT: Record<string, { title: string; body: string }> = {
  en: { title: 'Test notification', body: 'Push notifications work.' },
  de: { title: 'Testmitteilung', body: 'Push-Mitteilungen funktionieren.' },
  fr: { title: 'Notification de test', body: 'Les notifications push fonctionnent.' },
  es: { title: 'Notificación de prueba', body: 'Las notificaciones push funcionan.' },
  it: { title: 'Notifica di prova', body: 'Le notifiche push funzionano.' },
  'pt-BR': { title: 'Notificação de teste', body: 'As notificações push funcionam.' },
  nl: { title: 'Testmelding', body: 'Pushmeldingen werken.' },
  pl: { title: 'Powiadomienie testowe', body: 'Powiadomienia push działają.' },
};

type Ticket = { status: 'ok' | 'error'; details?: { error?: string } };

export default {
  fetch: userFunction(async (req, { userId, admin }) => {
    if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

    const { data: rows, error } = await admin.from('push_tokens').select('token, language').eq('user_id', userId);
    if (error) throw error;
    if (!rows.length) return json({ sent: 0, removed: 0 });

    const invalid: string[] = [];
    let sent = 0;
    for (let i = 0; i < rows.length; i += CHUNK) {
      const chunk = rows.slice(i, i + CHUNK);
      const response = await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: HEADERS,
        // data.url opens an in-app route when the notification is tapped (src/modules/push/link.ts).
        body: JSON.stringify(chunk.map((r) => ({ to: r.token, ...(TEXT[r.language] ?? TEXT.en), data: { url: '/settings' } }))),
      });
      if (!response.ok) throw new Error(`Expo Push Service answered ${response.status}`);
      const { data: tickets } = (await response.json()) as { data: Ticket[] };
      tickets.forEach((ticket, index) => {
        if (ticket.status === 'ok') sent++;
        else if (ticket.details?.error === 'DeviceNotRegistered') invalid.push(chunk[index].token);
      });
    }

    // Invalid token cleanup: the app was uninstalled or the token expired.
    if (invalid.length) {
      const { error: deleteError } = await admin.from('push_tokens').delete().eq('user_id', userId).in('token', invalid);
      if (deleteError) throw deleteError;
    }
    return json({ sent, removed: invalid.length });
  }),
};
