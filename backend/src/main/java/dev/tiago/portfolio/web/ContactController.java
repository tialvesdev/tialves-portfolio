package dev.tiago.portfolio.web;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.UUID;

import dev.tiago.portfolio.model.ContactReceipt;
import dev.tiago.portfolio.model.ContactRequest;
import dev.tiago.portfolio.security.ContactRateLimiter;
import dev.tiago.portfolio.security.TooManyMessagesException;
import dev.tiago.portfolio.service.ContactService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService contacts;

    private final ContactRateLimiter limiter;

    public ContactController(ContactService contacts, ContactRateLimiter limiter) {
        this.contacts = contacts;
        this.limiter = limiter;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ContactReceipt send(@Valid @RequestBody ContactRequest request, HttpServletRequest http) {
        // o robô recebe a mesma resposta de quem deu certo, e nada é enviado
        if (request.fromBot()) {
            return new ContactReceipt(UUID.randomUUID().toString(), Instant.now());
        }
        if (!limiter.tryAcquire(client(http))) {
            throw new TooManyMessagesException();
        }
        return contacts.receive(request);
    }

    /** No Render o tráfego passa pela Cloudflare, que informa o endereço real e sobrescreve o que vier de fora. */
    private static String client(HttpServletRequest http) {
        String ip = http.getHeader("CF-Connecting-IP");
        return ip != null && !ip.isBlank() ? ip : http.getRemoteAddr();
    }
}
