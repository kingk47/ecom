import emailjs from '@emailjs/browser';

// These should be set in the AI Studio Secrets panel
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_default';
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_default';
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'public_key_default';

export interface EmailParams {
  to_name: string;
  to_email: string;
  order_id: string;
  order_status: string;
  order_total: string;
  order_details: string;
}

export const sendOrderStatusEmail = async (params: EmailParams) => {
  try {
    // If keys are not configured, we just log to console (simulation)
    if (!import.meta.env.VITE_EMAILJS_SERVICE_ID) {
      console.log('--- EMAIL SIMULATION ---');
      console.log(`To: ${params.to_name} (${params.to_email})`);
      console.log(`Subject: Order #${params.order_id} Status Update: ${params.order_status}`);
      console.log(`Details: ${params.order_details}`);
      console.log(`Total: ${params.order_total}`);
      console.log('-------------------------');
      return { status: 200, text: 'Simulation successful' };
    }

    const response = await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      {
        ...params,
      },
      PUBLIC_KEY
    );

    console.log('Email sent successfully:', response.status, response.text);
    return response;
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
};
