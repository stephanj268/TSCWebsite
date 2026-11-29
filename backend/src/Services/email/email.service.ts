import 'dotenv/config';
import nodemailer from 'nodemailer';
import type { IBooking } from '../booking/booking.model.ts';

const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 2525,
    secure: false,
    requireTLS: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

export async function sendBookingEmails(booking: IBooking, service: string, option?: string) {
    const date = new Date(booking.startDate).toLocaleString('en-US', {
        timeZone: 'America/Antigua',
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    const details = [
        `Service: ${service}`,
        `Option: ${option}`,
        `Date: ${date}`,
        `Persons: ${booking.maxPersons}`,
        `Name: ${booking.firstname} ${booking.lastname}`,
        `Email: ${booking.email}`,
        `Phone: ${booking.phonenumber}`,
    ].join('\n');

    const results = await Promise.allSettled([
        // Confirmation to the customer
        transporter.sendMail({
            from: { name: 'Space Ship Taxi & Tours', address: process.env.MAIL_FROM! },
            to: booking.email,
            replyTo: process.env.OWNER_EMAIL!,
            subject: 'We received your booking',
            text: `Hi ${booking.firstname},\n\nWe received your booking request:\n\n${details}\n\nWe will contact you to confirm.\n\nSpace Ship Taxi & Tours`,
        }),
        // Notification to the business
        transporter.sendMail({
            from: { name: 'Website Bookings', address: process.env.MAIL_FROM! },
            to: process.env.OWNER_EMAIL!,
            replyTo: booking.email,
            subject: `New ${service} booking from ${booking.firstname} ${booking.lastname}`,
            text: details,
        }),
    ]);

    for (const result of results) {
        if (result.status === 'rejected') console.log('[EMAIL ERROR]', result.reason);
    }
}
