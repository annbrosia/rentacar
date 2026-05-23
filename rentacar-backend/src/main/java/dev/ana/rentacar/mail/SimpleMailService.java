package dev.ana.rentacar.mail;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.lang.NonNull;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;

/**
 * SSDF [PS.2]: secrets (SMTP creds) from env/config, not hardcoded SSDF [PW.1]: minimal content, do
 * not include any sensitive data beyond what is needed
 */
@Service
@RequiredArgsConstructor
public class SimpleMailService implements MailService {
    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String from;

    @Override
    public void sendPasswordResetEmail(
            @NonNull final String toEmail,
            @NonNull final String fullName,
            @NonNull final String resetLink) {
        // SSDF [PW.4]: avoid leaking internal details in emails; keep language generic
        var msg = new SimpleMailMessage();
        msg.setFrom(from);
        msg.setTo(toEmail);
        msg.setSubject("Rest your Rent A Car password");
        msg.setText(
                """
                Hi %s,

                We received a request to reset your password.
                Click the link below to set a new one. The link expires in 60 minutes.

                %s

                If you didn't request this, you can safely ignore this email.

                Best regards,
                Rent A Car Team
                """
                        .formatted(fullName, resetLink));

        mailSender.send(msg);
    }

    @Override
    public void sendCarReassignmentEmail(
            @NonNull final String toEmail,
            @NotNull final String fullName,
            @NonNull final String confirmationNumber,
            @NonNull final String newCar,
            @NonNull final String reason) {
        var msg = new SimpleMailMessage();
        msg.setFrom(from);
        msg.setTo(toEmail);
        msg.setSubject("Update about your upcoming rental");
        msg.setText(
                """
                Hi %s,

                We're contacting you about your upcoming rental.

                Booking reference: %s

                The originally assigned vehicle is no longer available.
                A different car has now been assigned to your booking instead.

                Your rental details stay the same (location, date and time).

                New car: %s
                Reason: %s

                You don't need to take any action.

                If you have any questions, reply to this email.

                Best regards,
                Rent A Car Team
                """
                        .formatted(fullName, confirmationNumber, newCar, reason));

        mailSender.send(msg);
    }

    @Override
    public void sendRentalCancellationEmail(
            @NonNull final String toEmail,
            @NonNull final String fullName,
            @NonNull final String confirmationNumber,
            final boolean free,
            BigDecimal fee) {
        String body;
        if (free) {
            body =
                    """
                Hi %s,

                This is a confirmation that your rental has been cancelled.

                Booking reference: %s

                No cancellation fee was applied.

                Best regards,
                Rent A Car Team
                """
                            .formatted(fullName, confirmationNumber);
        } else {
            body =
                    """
                Hi %s,

                This is a confirmation that your rental has been cancelled.

                Booking reference: %s

                A cancellation fee was applied.
                Total fee: %s EUR

                Best regards,
                Rent A Car Team
                """
                            .formatted(fullName, confirmationNumber, fee.toPlainString());
        }
        var msg = new SimpleMailMessage();
        msg.setFrom(from);
        msg.setTo(toEmail);
        msg.setSubject("Your rental cancellation confirmation");
        msg.setText(body);

        mailSender.send(msg);
    }

    @Override
    public void sendRentalCancellationByVendorEmail(
            @NonNull final String toEmail,
            @NonNull final String fullName,
            @NonNull final String confirmationNumber) {
        var msg = new SimpleMailMessage();
        msg.setFrom(from);
        msg.setTo(toEmail);
        msg.setSubject("Your rental booking has been cancelled");
        msg.setText(
                """
                Hi %s,

                We’re contacting you to notify you that your rental booking has been cancelled by the vehicle provider.

                Booking reference: %s

                This means the vehicle will not be available for pickup anymore.

                If you have already paid, any applicable refunds will be processed according to our policy.
                If you need assistance or would like to make a new booking, please feel free to contact us.

                Best regards,
                Rent A Car Team
                """
                        .formatted(fullName, confirmationNumber));

        mailSender.send(msg);
    }
}
