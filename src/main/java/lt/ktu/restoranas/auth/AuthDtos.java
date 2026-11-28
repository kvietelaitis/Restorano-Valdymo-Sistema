package lt.ktu.restoranas.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lt.ktu.restoranas.user.Role;
import lt.ktu.restoranas.user.User;

import java.time.OffsetDateTime;

public final class AuthDtos {
    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 100) String email,
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotBlank @Size(max = 100) String name
    ) {
    }

    public record LoginRequest(
            @NotBlank String email,
            @NotBlank String password
    ) {
    }

    public record RefreshRequest(@NotBlank String refreshToken) {
    }

    public record TokenResponse(
            String accessToken,
            String refreshToken,
            String tokenType,
            long expiresIn,
            UserResponse user
    ) {
    }

    /** restaurantId – workplace of a WAITER, otherwise null. */
    public record UserResponse(Long id, String email, String name, Role role, Long restaurantId, OffsetDateTime createdAt) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getEmail(), u.getName(), u.getRole(),
                    u.getWorkplace() == null ? null : u.getWorkplace().getId(), u.getCreatedAt());
        }
    }
}
