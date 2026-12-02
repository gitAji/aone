import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendAdminNotification, sendClientEmail } from '@/lib/mail';

export async function POST(request) {
  try {
    const { name, email, phone, company, services, projectDescription, budget, timeline } = await request.json();

    // Basic validation
    if (!name || !email || !phone || !projectDescription || services.length === 0 || !budget || !timeline) {
      return NextResponse.json({ error: 'All required fields must be filled.' }, { status: 400 });
    }

    let requestId = null;

    try {
      const docRef = await addDoc(collection(db, 'quote_requests'), {
        full_name: name,
        email,
        phone,
        company_name: company,
        services_of_interest: services,
        project_description: projectDescription,
        estimated_budget: budget,
        desired_timeline: timeline,
        created_at: serverTimestamp(),
      });
      requestId = docRef.id;
    } catch (err) {
      console.error('Failed to save quote request (check Firestore rules are deployed for quote_requests):', err);
    }

    try {
      await sendClientEmail({
        to: email,
        subject: `We got your quote request, ${name}`,
        html: `
          <div style="font-family: sans-serif; padding: 24px; color: #0f172a;">
            <p>Hi ${name},</p>
            <p>Thanks for requesting a quote from Aone. Here's what you sent us:</p>
            <ul>
              <li><strong>Services:</strong> ${services ? services.join(', ') : 'N/A'}</li>
              <li><strong>Budget:</strong> ${budget}</li>
              <li><strong>Timeline:</strong> ${timeline}</li>
            </ul>
            <p>We review every request personally and will get back to you with pricing and next steps within 24 hours.</p>
            <p>Talk soon,<br>The Aone Team</p>
          </div>
        `,
      });
    } catch (err) {
      console.error('Failed to email quote confirmation to customer:', err);
    }

    try {
      await sendAdminNotification({
        subject: `New Quote Request: ${name}`,
        text: `
          A new quote request has been submitted.

          Name: ${name}
          Email: ${email}
          Phone: ${phone}
          Company: ${company || 'N/A'}
          Services: ${services ? services.join(', ') : 'None selected'}
          Project Description: ${projectDescription}
          Budget: ${budget}
          Timeline: ${timeline}
        `
      });
    } catch (err) {
      console.error('Failed to notify admin of quote request:', err);
    }

    return NextResponse.json({
      message: 'Quote request received successfully!',
      id: requestId
    }, { status: 200 });
  } catch (error) {
    console.error('Error processing quote request:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
