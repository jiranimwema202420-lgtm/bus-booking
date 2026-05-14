import { toast } from "sonner";

/**
 * LuxeBus Notification Service (Simulated)
 * In production, these methods would trigger Firebase Cloud Functions 
 * to send real emails via SendGrid/Mailgun and SMS via Twilio/Africa's Talking.
 */
export const notificationService = {
  
  async sendBookingConfirmation(email: string, bookingId: string) {
    console.log(`[Notification] Sending booking confirmation to ${email} for #${bookingId}`);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    toast.success("Confirmation email sent to passenger", {
      description: `Booking #${bookingId.substring(0, 8).toUpperCase()}`
    });
  },

  async sendPaymentReceipt(phoneNumber: string, amount: number, receipt: string) {
    console.log(`[Notification] Sending SMS receipt to ${phoneNumber}: KES ${amount} (Receipt: ${receipt})`);
    await new Promise(resolve => setTimeout(resolve, 600));
    toast.success("M-Pesa receipt sent via SMS", {
      description: `To: ${phoneNumber}`
    });
  },

  async sendCancellationAlert(email: string, bookingId: string) {
    console.log(`[Notification] Sending cancellation alert to ${email} for #${bookingId}`);
    await new Promise(resolve => setTimeout(resolve, 500));
    toast.info("Cancellation notice sent to passenger");
  }

};
