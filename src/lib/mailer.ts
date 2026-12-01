export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface Mailer {
  send(msg: MailMessage): Promise<{ delivered: boolean; devPreviewCode?: string }>;
}

class ConsoleMailer implements Mailer {
  async send(msg: MailMessage) {
    // Extract 6-digit OTP if present so demo/dev UI can display it when DEMO_MODE=true
    const match = /\b(\d{6})\b/.exec(msg.text);
    return {
      delivered: true,
      devPreviewCode: process.env.DEMO_MODE === "true" && match ? match[1] : undefined,
    };
  }
}

class BrevoMailer implements Mailer {
  async send(msg: MailMessage) {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
      return new ConsoleMailer().send(msg);
    }
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Mulaqaat", email: "no-reply@mulaqaat.app" },
        to: [{ email: msg.to }],
        subject: msg.subject,
        textContent: msg.text,
      }),
    });
    return { delivered: res.ok };
  }
}

export function getMailer(): Mailer {
  if (process.env.MAIL_PROVIDER === "brevo" && process.env.BREVO_API_KEY) {
    return new BrevoMailer();
  }
  return new ConsoleMailer();
}
