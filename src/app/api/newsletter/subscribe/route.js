import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { sendAdminNotification, sendNewsletterWelcomeEmail } from '@/lib/mail';
import { pushSubscriberToCrm } from '@/lib/crm';

const SITE_URL = 'https://aone.no';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  try {
    const { email: rawEmail, language = 'en', source = 'blog' } = await request.json();
    const email = (rawEmail || '').trim().toLowerCase();

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 });
    }

    let adminDb;
    try {
      adminDb = getAdminDb();
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }

    const collectionRef = adminDb.collection('newsletter_subscribers');
    // De-dup by email -- only possible via the Admin SDK (client reads are
    // denied by firestore.rules), see the comment there for why.
    const existingSnap = await collectionRef.where('email', '==', email).limit(1).get();

    let docId;
    let alreadyActive = false;

    if (!existingSnap.empty) {
      const existingDoc = existingSnap.docs[0];
      docId = existingDoc.id;
      alreadyActive = existingDoc.data().status === 'active';
      if (!alreadyActive) {
        await existingDoc.ref.update({ status: 'active', language, reactivated_at: new Date().toISOString() });
      }
    } else {
      const docRef = await collectionRef.add({
        email,
        language,
        source,
        status: 'active',
        created_at: new Date().toISOString(),
      });
      docId = docRef.id;
    }

    // Firestore's auto-generated doc ID doubles as an unguessable
    // one-click-unsubscribe token -- no separate token field needed.
    const unsubscribeUrl = `${SITE_URL}/api/newsletter/unsubscribe?id=${docId}`;

    if (!alreadyActive) {
      try {
        await sendNewsletterWelcomeEmail({ to: email, language, unsubscribeUrl });
      } catch (err) {
        console.error('Failed to send newsletter welcome email:', err);
      }

      try {
        await sendAdminNotification({
          subject: 'New Newsletter Subscriber',
          text: `New newsletter subscriber: ${email} (source: ${source}, language: ${language})`,
        });
      } catch (err) {
        console.error('Failed to notify admin of new newsletter subscriber:', err);
      }

      // Best-effort -- never blocks or fails the subscription itself (see
      // crm.js for why this currently no-ops without real CRM credentials).
      pushSubscriberToCrm({ email, language, source }).catch(() => {});
    }

    return NextResponse.json({ success: true, alreadySubscribed: alreadyActive }, { status: 200 });
  } catch (error) {
    console.error('Error processing newsletter subscription:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
