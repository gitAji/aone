import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';

// One-click unsubscribe link from the footer of every newsletter email --
// `id` is the subscriber's own Firestore doc ID (see subscribe/route.js for
// why that doubles as an unguessable token). GET, not POST, because this is
// meant to work from a plain email link click with no JS/form involved.
export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) {
    return new NextResponse('Missing unsubscribe id.', { status: 400 });
  }

  let adminDb;
  try {
    adminDb = getAdminDb();
  } catch (err) {
    return new NextResponse(err.message, { status: 503 });
  }

  try {
    const docRef = adminDb.collection('newsletter_subscribers').doc(id);
    const snap = await docRef.get();
    if (snap.exists) {
      await docRef.update({ status: 'unsubscribed', unsubscribed_at: new Date().toISOString() });
    }
    // Succeed even if the doc was already gone/unsubscribed -- an
    // unsubscribe link clicked twice should never show an error.
    return new NextResponse(
      '<html><body style="font-family: Arial, sans-serif; text-align: center; padding: 60px 20px;"><h1>You\'ve been unsubscribed.</h1><p>You will no longer receive blog update emails from Aone.</p></body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  } catch (error) {
    console.error('Error processing newsletter unsubscribe:', error);
    return new NextResponse('Failed to unsubscribe.', { status: 500 });
  }
}
