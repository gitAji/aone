import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendAdminNotification, sendClientEmail } from '@/lib/mail';

// Captured when the chat widget can't reach the (laptop-hosted) support agent
// -- same "name + email, we'll follow up" fallback the rest of the site uses
// for its lead-capture forms (see api/consultation/route.js).
export async function POST(request) {
  try {
    const { name, email, message } = await request.json();

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }

    let leadId = null;

    try {
      const docRef = await addDoc(collection(db, 'chat_leads'), {
        name,
        email,
        message: message || '',
        created_at: serverTimestamp(),
      });
      leadId = docRef.id;
    } catch (err) {
      console.error('Failed to save chat lead (check Firestore rules are deployed for chat_leads):', err);
    }

    try {
      await sendClientEmail({
        to: email,
        subject: `Thanks for reaching out, ${name}`,
        html: `
          <div style="font-family: sans-serif; padding: 24px; color: #0f172a;">
            <p>Hi ${name},</p>
            <p>Thanks for leaving your details with us. Our live chat was offline for a moment, but we've got your message and will get back to you shortly.</p>
            <p>Talk soon,<br>The Aone Team</p>
          </div>
        `,
      });
    } catch (err) {
      console.error('Failed to email chat lead confirmation to customer:', err);
    }

    try {
      await sendAdminNotification({
        subject: `New Chat Lead: ${name}`,
        text: `
          The AI chat widget was offline, so a visitor left their details instead.

          Name: ${name}
          Email: ${email}
          Message: ${message || 'N/A'}
        `,
      });
    } catch (err) {
      console.error('Failed to notify admin of chat lead:', err);
    }

    return NextResponse.json({ message: 'Lead captured successfully!', id: leadId }, { status: 200 });
  } catch (error) {
    console.error('Error processing chat lead:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
