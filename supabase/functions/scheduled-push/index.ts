// Supabase Edge Function: scheduled-push
// Triggered by pg_cron (e.g., every 15 minutes) to send Firebase Cloud Messaging (FCM)
// push notifications to your Android phone even when your laptop is shut down.
//
// Required Supabase Secrets:
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY
//   FCM_SERVER_KEY (or FCM v1 OAuth token)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface ScheduleItem {
  id: string;
  title: string;
  body: string;
  time: string;
  days: number[];
  enabled: boolean;
}

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const fcmServerKey = Deno.env.get('FCM_SERVER_KEY') || '';

  const supabase = createClient(supabaseUrl, serviceKey);

  // Convert UTC to IST (UTC+5:30)
  const nowUtc = new Date();
  const istMs = nowUtc.getTime() + 5.5 * 60 * 60 * 1000;
  const ist = new Date(istMs);
  const currentDay = ist.getUTCDay();
  const currentMinutes = ist.getUTCHours() * 60 + ist.getUTCMinutes();

  const { data: states } = await supabase
    .from('aashi_sync_state')
    .select('profile_key, state_json');

  let sentCount = 0;

  for (const row of states || []) {
    const schedules: ScheduleItem[] = row?.state_json?.schedules || [];
    const due = schedules.filter((s) => {
      if (!s.enabled || !s.days?.includes(currentDay)) return false;
      const [h, m] = (s.time || '').split(':').map(Number);
      if (Number.isNaN(h) || Number.isNaN(m)) return false;
      const schedMins = h * 60 + m;
      return Math.abs(schedMins - currentMinutes) <= 7;
    });

    if (due.length === 0) continue;

    const { data: tokens } = await supabase
      .from('aashi_device_tokens')
      .select('token')
      .eq('profile_key', row.profile_key);

    for (const sched of due) {
      for (const t of tokens || []) {
        if (!fcmServerKey) continue;
        await fetch('https://fcm.googleapis.com/fcm/send', {
          method: 'POST',
          headers: {
            Authorization: `key=${fcmServerKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: t.token,
            notification: {
              title: sched.title,
              body: sched.body,
              sound: 'default',
            },
          }),
        });
        sentCount++;
      }
    }
  }

  return new Response(JSON.stringify({ ok: true, sentCount }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
