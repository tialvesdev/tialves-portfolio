package dev.tiago.portfolio.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        @NotBlank(message = "Informe seu nome.")
        @Size(min = 2, max = 80, message = "O nome precisa ter entre 2 e 80 caracteres.")
        String name,

        @NotBlank(message = "Informe seu e-mail.")
        @Email(regexp = "[^\\s@]+@[^\\s@.]+(\\.[^\\s@.]+)*\\.[^\\s@.]{2,}", message = "Informe um e-mail válido.")
        @Size(max = 120, message = "Use até 120 caracteres.")
        String email,

        @NotBlank(message = "Escreva uma mensagem.")
        @Size(min = 10, max = 2000, message = "A mensagem precisa ter entre 10 e 2000 caracteres.")
        String message,

        // campo isca: fica escondido no formulário, então só um robô o preenche
        String website) {

    public ContactRequest(String name, String email, String message) {
        this(name, email, message, null);
    }

    public boolean fromBot() {
        return website != null && !website.isBlank();
    }
}
