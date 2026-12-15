package dev.tiago.portfolio.security;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import dev.tiago.portfolio.config.PortfolioProperties;

/**
 * Limita os envios do formulário: alguns por hora para cada visitante e um teto diário geral,
 * abaixo da cota do Resend. Fica em memória, o que basta para uma única instância.
 */
@Component
public class ContactRateLimiter {

    private static final Duration HOUR = Duration.ofHours(1);
    private static final Duration DAY = Duration.ofDays(1);

    private final int perHour;
    private final int perDay;
    private final Clock clock;
    private final Map<String, Deque<Instant>> byClient = new HashMap<>();
    private final Deque<Instant> all = new ArrayDeque<>();

    @Autowired
    public ContactRateLimiter(PortfolioProperties props) {
        this(props.contact().perHour(), props.contact().perDay(), Clock.systemUTC());
    }

    ContactRateLimiter(int perHour, int perDay, Clock clock) {
        this.perHour = perHour;
        this.perDay = perDay;
        this.clock = clock;
    }

    /** Conta um envio deste visitante; devolve false se ele passou do limite (e então não conta). */
    public synchronized boolean tryAcquire(String client) {
        Instant now = clock.instant();
        drop(all, now.minus(DAY));
        byClient.values().forEach(q -> drop(q, now.minus(HOUR)));
        byClient.values().removeIf(Deque::isEmpty);
        Deque<Instant> mine = byClient.get(client);
        if (all.size() >= perDay || (mine != null && mine.size() >= perHour)) {
            return false;
        }
        byClient.computeIfAbsent(client, k -> new ArrayDeque<>()).addLast(now);
        all.addLast(now);
        return true;
    }

    private static void drop(Deque<Instant> queue, Instant limit) {
        while (!queue.isEmpty() && queue.peekFirst().isBefore(limit)) {
            queue.removeFirst();
        }
    }
}
