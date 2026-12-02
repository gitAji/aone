import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendAdminNotification, sendClientEmail } from '@/lib/mail';

export async function POST(request) {
  try {
    const { name, email, subject, issueDescription, priority } = await request.json();

    // Basic validation
    if (!name || !email || !subject || !issueDescription || !priority) {
      return NextResponse.json({ error: 'All required fields must be filled.' }, { status: 400 });
    }

    let ticketId = null;

    try {
      const docRef = await addDoc(collection(db, 'support_requests'), {
        full_name: name,
        email,
        subject,
        issue_description: issueDescription,
        priority,
        created_at: serverTimestamp(),
      });
      ticketId = docRef.id;
    } catch (err) {
      console.error('Failed to save support ticket (check Firestore rules are deployed for support_requests):', err);
    }

    try {
      await sendClientEmail({
        to: email,
        subject: `We got your support ticket: ${subject}`,
        html: `
          <div style="font-family: sans-serif; padding: 24px; color: #0f172a;">
            <p>Hi ${name},</p>
            <p>We've received your support ticket and will get back to you as soon as possible.</p>
            <ul>
              <li><strong>Subject:</strong> ${subject}</li>
              <li><strong>Priority:</strong> ${priority}</li>
            </ul>
            <p>Thanks for your patience,<br>The Aone Team</p>
          </div>
        `,
      });
    } catch (err) {
      console.error('Failed to email support confirmation to customer:', err);
    }

    try {
      await sendAdminNotification({
        subject: `New Support Ticket [${priority}]: ${subject}`,
        text: `
          A new support ticket has been created.

          Name: ${name}
          Email: ${email}
          Subject: ${subject}
          Priority: ${priority}
          Issue: ${issueDescription}
        `
      });
    } catch (err) {
      console.error('Failed to notify admin of support ticket:', err);
    }

    return NextResponse.json({
      message: 'Support request received successfully!',
      id: ticketId
    }, { status: 200 });
  } catch (error) {
    console.error('Error processing support request:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
