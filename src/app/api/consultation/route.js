import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendAdminNotification, sendClientEmail } from '@/lib/mail';

export async function POST(request) {
  try {
    const {
      fullName,
      email,
      phone,
      companyName,
      servicesOfInterest,
      biggestChallenge,
      preferredTime,
    } = await request.json();

    // Basic validation
    if (!fullName || !email) {
      return NextResponse.json({ error: 'Full Name and Email are required.' }, { status: 400 });
    }

    let requestId = null;

    try {
      const docRef = await addDoc(collection(db, 'consultation_requests'), {
        full_name: fullName,
        email,
        phone,
        company_name: companyName,
        services_of_interest: servicesOfInterest,
        biggest_challenge: biggestChallenge,
        preferred_time: preferredTime,
        created_at: serverTimestamp(),
      });
      requestId = docRef.id;
    } catch (err) {
      console.error('Failed to save consultation request (check Firestore rules are deployed for consultation_requests):', err);
    }

    try {
      await sendClientEmail({
        to: email,
        subject: `We got your consultation request, ${fullName}`,
        html: `
          <div style="font-family: sans-serif; padding: 24px; color: #0f172a;">
            <p>Hi ${fullName},</p>
            <p>Thanks for requesting a free consultation with Aone. We'll reach out within 24 hours to schedule a time that works for you.</p>
            <p>Talk soon,<br>The Aone Team</p>
          </div>
        `,
      });
    } catch (err) {
      console.error('Failed to email consultation confirmation to customer:', err);
    }

    try {
      await sendAdminNotification({
        subject: `New Consultation Request: ${fullName}`,
        text: `
          A new consultation request has been submitted.

          Name: ${fullName}
          Email: ${email}
          Phone: ${phone || 'N/A'}
          Company: ${companyName || 'N/A'}
          Services: ${servicesOfInterest ? servicesOfInterest.join(', ') : 'None selected'}
          Challenge: ${biggestChallenge || 'N/A'}
          Preferred Time: ${preferredTime || 'N/A'}
        `
      });
    } catch (err) {
      console.error('Failed to notify admin of consultation request:', err);
    }

    return NextResponse.json({
      message: 'Consultation request submitted successfully!',
      id: requestId
    }, { status: 200 });
  } catch (error) {
    console.error('Error processing consultation request:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
