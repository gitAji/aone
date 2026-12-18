import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { getItArticles } from '@/lib/newsroom';
import { translateArticleToNorwegian } from '@/lib/newsroomTranslate';
import { sendNewPostNotificationEmail } from '@/lib/mail';

const SITE_URL = 'https://aone.no';
// How many of the most recent articles to check on every run -- new enough
// that a missed/failed run still gets caught on the next one, small enough
// that this stays a cheap, fast request every time it's triggered.
const CHECK_LATEST_N = 10;

// Meant to be hit by an external scheduler (cron-job.org, GitHub Actions
// cron, Netlify scheduled function, etc.) -- this repo has no cron
// infrastructure of its own to fire it automatically yet, so whatever
// triggers it must send `Authorization: Bearer <NEWSLETTER_CRON_SECRET>`.
function isAuthorized(request) {
  const expected = process.env.NEWSLETTER_CRON_SECRET;
  if (!expected) return false;
  const auth = request.headers.get('authorization') || '';
  return auth === `Bearer ${expected}`;
}

export async function POST(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let adminDb;
  try {
    adminDb = getAdminDb();
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 503 });
  }

  try {
    const { articles } = await getItArticles({ pageSize: CHECK_LATEST_N });
    const notifiedRef = adminDb.collection('newsletter_notified_posts');
    const subscribersSnap = await adminDb
      .collection('newsletter_subscribers')
      .where('status', '==', 'active')
      .get();
    const subscribers = subscribersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    let newPostCount = 0;
    let emailsSent = 0;

    for (const article of articles) {
      const notifiedDoc = await notifiedRef.doc(article.slug).get();
      if (notifiedDoc.exists) continue;

      newPostCount += 1;
      const no = await translateArticleToNorwegian(article).catch(() => null);
      const bySlug = {
        en: { title: article.title, excerpt: article.excerpt },
        no: { title: no?.title || article.title, excerpt: no?.excerpt || article.excerpt },
      };
      const readMoreUrl = `${SITE_URL}/blog/${article.slug}`;

      const results = await Promise.allSettled(
        subscribers.map((sub) => {
          const lang = sub.language === 'no' ? 'no' : 'en';
          const unsubscribeUrl = `${SITE_URL}/api/newsletter/unsubscribe?id=${sub.id}`;
          return sendNewPostNotificationEmail({
            to: sub.email,
            language: lang,
            article: bySlug[lang],
            readMoreUrl,
            unsubscribeUrl,
          });
        })
      );
      emailsSent += results.filter((r) => r.status === 'fulfilled' && r.value?.success).length;

      await notifiedRef.doc(article.slug).set({
        title: article.title,
        notified_at: new Date().toISOString(),
        subscriber_count: subscribers.length,
      });
    }

    return NextResponse.json({ success: true, newPostCount, subscriberCount: subscribers.length, emailsSent });
  } catch (error) {
    console.error('Error running newsletter notify-new-posts job:', error);
    return NextResponse.json({ error: 'Failed to run notify job.' }, { status: 500 });
  }
}
