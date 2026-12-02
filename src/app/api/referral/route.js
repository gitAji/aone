import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendAdminNotification, sendClientEmail } from '@/lib/mail';

export async function POST(request) {
  try {
    const { referrerName, referrerEmail, referredName, referredEmail, referredCompany, referredService, additionalNotes } = await request.json();

    // Basic validation
    if (!referrerName || !referrerEmail || !referredName || !referredEmail) {
      return NextResponse.json({ error: 'Referrer Name, Referrer Email, Referred Name, and Referred Email are required.' }, { status: 400 });
    }

    let referralId = null;

    try {
      const docRef = await addDoc(collection(db, 'referrals'), {
        referrer_name: referrerName,
        referrer_email: referrerEmail,
        referred_name: referredName,
        referred_email: referredEmail,
        referred_company: referredCompany,
        referred_service: referredService,
        additional_notes: additionalNotes,
        created_at: serverTimestamp(),
      });
      referralId = docRef.id;
    } catch (err) {
      console.error('Failed to save referral (check Firestore rules are deployed for referrals):', err);
    }

    // Only the referrer (who actually submitted the form, and consented
    // to being emailed) gets a confirmation -- not the referred party,
    // who never interacted with the site and hasn't consented to anything.
    try {
      await sendClientEmail({
        to: referrerEmail,
        subject: `Thanks for the referral, ${referrerName}!`,
        html: `
          <div style="font-family: sans-serif; padding: 24px; color: #0f172a;">
            <p>Hi ${referrerName},</p>
            <p>Thanks for referring <strong>${referredName}</strong> to Aone! We'll reach out to them shortly.</p>
            <p>We'll let you know once things move forward.</p>
            <p>Thanks again,<br>The Aone Team</p>
          </div>
        `,
      });
    } catch (err) {
      console.error('Failed to email referral confirmation to referrer:', err);
    }

    try {
      await sendAdminNotification({
        subject: `New Referral: ${referrerName} referred ${referredName}`,
        text: `
          A new referral has been submitted.

          --- REFERRER ---
          Name: ${referrerName}
          Email: ${referrerEmail}

          --- REFERRED PARTY ---
          Name: ${referredName}
          Email: ${referredEmail}
          Company: ${referredCompany || 'N/A'}
          Service: ${referredService || 'N/A'}
          Notes: ${additionalNotes || 'N/A'}
        `
      });
    } catch (err) {
      console.error('Failed to notify admin of referral:', err);
    }

    return NextResponse.json({
      message: 'Referral submitted successfully!',
      id: referralId
    }, { status: 200 });
  } catch (error) {
    console.error('Error processing referral:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
