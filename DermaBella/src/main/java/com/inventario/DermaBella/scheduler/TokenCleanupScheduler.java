package com.inventario.DermaBella.scheduler;


import com.inventario.DermaBella.repositories.PasswordResetTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Slf4j
@RequiredArgsConstructor
public class TokenCleanupScheduler {

    private final PasswordResetTokenRepository tokenRepository;


    @Scheduled(cron = "0 0 3 * * ?")
    @Transactional
    public void cleanExpiredTokens() {
        log.info("Iniciando tarea programada (CRON): Limpieza de tokens expirados en la BD...");

        tokenRepository.deleteExpiredOrUsedTokens();

        log.info("Limpieza de tokens finalizada con éxito. Base de datos optimizada.");
    }
}