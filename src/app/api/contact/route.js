import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendAdminNotification, sendClientEmail } from '@/lib/mail';

export async function POST(request) {
  try {
    const { name, email, subject, message } = await request.json();

    // Basic validation
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'Name, Email, Subject, and Message are required.' }, { status: 400 });
    }

    let messageId = null;

    try {
      const docRef = await addDoc(collection(db, 'contact_messages'), {
        full_name: name,
        email,
        subject,
        message,
        created_at: serverTimestamp(),
      });
      messageId = docRef.id;
    } catch (err) {
      console.error('Failed to save contact message (check Firestore rules are deployed for contact_messages):', err);
    }

    try {
      await sendClientEmail({
        to: email,
        subject: `We got your message, ${name}`,
        html: `
          <div style="font-family: sans-serif; padding: 24px; color: #0f172a;">
            <p>Hi ${name},</p>
            <p>Thanks for reaching out to Aone. We've received your message about "<strong>${subject}</strong>" and will get back to you as soon as possible.</p>
            <p>Talk soon,<br>The Aone Team</p>
          </div>
        `,
      });
    } catch (err) {
      console.error('Failed to email contact confirmation to customer:', err);
    }

    try {
      await sendAdminNotification({
        subject: `New Contact Message: ${subject}`,
        text: `
          You have a new message from the contact form.

          Name: ${name}
          Email: ${email}
          Subject: ${subject}
          Message: ${message}
        `
      });
    } catch (err) {
      console.error('Failed to notify admin of contact message:', err);
    }

    return NextResponse.json({
      message: 'Contact message sent successfully!',
      id: messageId
    }, { status: 200 });
  } catch (error) {
    console.error('Error processing contact form:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
