package com.inventario.DermaBella.services.impl;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class EmailService {


    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void sendPasswordResetCode(String toEmail, String code) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Dermabella - Código de Verificación");

            String formattedCodeHtml = Arrays.stream(code.split(""))
                    .map(digit -> "<span class='digit'>" + digit + "</span>")
                    .collect(Collectors.joining());

            String htmlContent = """
                <!DOCTYPE html>
                <html lang="es">
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f9fafb; margin: 0; padding: 40px 20px; }
                        .container { max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.08); border: 1px solid #f3f4f6; }
                        .header { background-color: #ffffff; padding: 30px 20px 10px; text-align: center; border-bottom: 2px solid #fdfbfb; }
                        .header h1 { color: #c9707e; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px; }
                        .content { padding: 30px 40px; text-align: center; color: #374151; }
                        .content h2 { color: #111827; font-size: 20px; margin-top: 0; font-weight: 600; }
                        .content p { font-size: 15px; line-height: 1.6; color: #4b5563; margin-bottom: 30px; }
                        
                        .code-wrapper { margin: 35px 0; text-align: center; }
                        .digit { 
                            display: inline-block; 
                            background-color: #fdfbfb; 
                            border: 2px solid #fce7eb; 
                            color: #c9707e; 
                            font-size: 28px; 
                            font-weight: 700; 
                            border-radius: 10px; 
                            width: 44px; 
                            height: 54px; 
                            line-height: 54px; 
                            text-align: center; 
                            margin: 0 4px; 
                        }
                        
                        .footer { background-color: #f9fafb; padding: 25px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #f3f4f6; }
                        .footer p { margin: 5px 0; }
                        .warning { color: #c9707e; font-weight: 600; font-size: 13px; margin-top: 20px; display: inline-block; background: #fff0f2; padding: 6px 12px; border-radius: 20px;}
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>DERMABELLA</h1>
                        </div>
                        <div class="content">
                            <h2>Verificación de Identidad</h2>
                            <p>Hemos recibido una solicitud para restablecer tu contraseña. Ingresa el siguiente código de 6 dígitos en la aplicación:</p>
                            
                            <div class="code-wrapper">
                                %s
                            </div>
                            
                            <span class="warning">Este código expirará en 15 minutos.</span>
                        </div>
                        <div class="footer">
                            <p>Si no solicitaste este código, puedes ignorar este correo de forma segura.</p>
                            <p>© 2026 Dermabella. Todos los derechos reservados.</p>
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(formattedCodeHtml);

            helper.setText(htmlContent, true);

            log.info("Enviando correo HTML Premium a: {}", toEmail);
            mailSender.send(message);
            log.info("¡Correo enviado exitosamente!");

        } catch (MessagingException | MailException e) {
            log.error("Error al enviar correo a {}: {}", toEmail, e.getMessage());
        }
    }
}