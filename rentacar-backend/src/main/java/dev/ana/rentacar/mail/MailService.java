package dev.ana.rentacar.mail;

import java.math.BigDecimal;

/** SSDF [PO.3]: clear interfaces help enforce responsibilities and review */
public interface MailService {
    void sendPasswordResetEmail(String toEmail, String fullName, String resetLink);

    void sendCarReassignmentEmail(
            String toEmail,
            String fullName,
            String confirmationNumber,
            String newCar,
            String reason);

    void sendRentalCancellationEmail(
            String toEmail,
            String fullName,
            String confirmationNumber,
            boolean free,
            BigDecimal fee);

    void sendRentalCancellationByVendorEmail(
            String toEmail, String fullName, String confirmationNumber);
}
