package dev.tiago.portfolio.security;

public class TooManyMessagesException extends RuntimeException {

    public TooManyMessagesException() {
        super("Muitas mensagens em pouco tempo. Tente de novo mais tarde.");
    }
}
