import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendAdminNotification, sendClientEmail } from '@/lib/mail';

// Backs the step-wizard on /free-consultation (pick a date, pick a time,
// enter name + email). Same client-SDK pattern as api/consultation/route.js
// -- no admin service account needed.
export async function POST(request) {
  try {
    const { fullName, email, phone, date, time, message } = await request.json();

    if (!fullName || !email || !date || !time) {
      return NextResponse.json({ error: 'Name, email, date and time are required.' }, { status: 400 });
    }

    const prettyDate = new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });

    let bookingId = null;

    // Each step awaited individually, each wrapped in its own try/catch --
    // a failure in any one (Firestore rules not deployed, bad SMTP creds,
    // etc.) must never crash the response the visitor sees or block the
    // others, but it also must not be a true fire-and-forget: on a
    // serverless platform the function's execution context can be torn
    // down right after the response is sent, killing an un-awaited network
    // call before it completes.
    try {
      const docRef = await addDoc(collection(db, 'consultation_bookings'), {
        full_name: fullName,
        email,
        phone: phone || '',
        date,
        time,
        message: message || '',
        created_at: serverTimestamp(),
      });
      bookingId = docRef.id;
    } catch (err) {
      console.error('Failed to save consultation booking (check Firestore rules are deployed for consultation_bookings):', err);
    }

    try {
      await sendClientEmail({
        to: email,
        subject: `You're booked with Ajee -- ${prettyDate} at ${time}`,
        html: `
          <div style="font-family: sans-serif; padding: 24px; color: #0f172a;">
            <p>Hi ${fullName},</p>
            <p>Your free consultation with <strong>Ajee</strong>, our IT Consultant, is confirmed for:</p>
            <p style="font-size: 18px; font-weight: bold; margin: 16px 0;">${prettyDate} at ${time}</p>
            <p>We'll confirm the meeting link/call details by email within 24 hours. If anything about the time doesn't work, just reply to this email.</p>
            <p>Talk soon,<br>The Aone Team</p>
          </div>
        `,
      });
    } catch (err) {
      console.error('Failed to email booking confirmation to customer:', err);
    }

    try {
      await sendAdminNotification({
        subject: `New Consultation Booking: ${fullName} (${prettyDate} ${time})`,
        text: `
          A new consultation appointment was booked.

          Name: ${fullName}
          Email: ${email}
          Phone: ${phone || 'N/A'}
          Date: ${prettyDate}
          Time: ${time}
          Message: ${message || 'N/A'}
        `,
      });
    } catch (err) {
      console.error('Failed to notify admin of consultation booking:', err);
    }

    return NextResponse.json({ message: 'Booking confirmed!', id: bookingId }, { status: 200 });
  } catch (error) {
    console.error('Error processing consultation booking:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
