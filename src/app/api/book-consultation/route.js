import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendAdminNotification } from '@/lib/mail';

// Backs the step-wizard on /free-consultation (pick a date, pick a time,
// enter name + email). Same client-SDK + admin-notification pattern as
// api/consultation/route.js -- no admin service account needed.
export async function POST(request) {
  try {
    const { fullName, email, phone, date, time, message } = await request.json();

    if (!fullName || !email || !date || !time) {
      return NextResponse.json({ error: 'Name, email, date and time are required.' }, { status: 400 });
    }

    const docRef = await addDoc(collection(db, 'consultation_bookings'), {
      full_name: fullName,
      email,
      phone: phone || '',
      date,
      time,
      message: message || '',
      created_at: serverTimestamp(),
    });

    await sendAdminNotification({
      subject: `New Consultation Booking: ${fullName} (${date} ${time})`,
      text: `
        A new consultation appointment was booked.

        Name: ${fullName}
        Email: ${email}
        Phone: ${phone || 'N/A'}
        Date: ${date}
        Time: ${time}
        Message: ${message || 'N/A'}
      `,
    });

    return NextResponse.json({ message: 'Booking confirmed!', id: docRef.id }, { status: 200 });
  } catch (error) {
    console.error('Error processing consultation booking:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
