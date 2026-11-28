package lt.ktu.restoranas.security;

import lt.ktu.restoranas.user.Role;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import java.util.Optional;

/** The caller as described by a validated access token (user id from "sub", role from "role"). */
public record AuthUser(Long id, Role role, Long restaurantId) {

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }

    /** Admin, or a waiter whose workplace (token claim "restaurantId") is this restaurant. */
    public boolean isStaffOf(Long rid) {
        return isAdmin() || (role == Role.WAITER && rid != null && rid.equals(restaurantId));
    }

    /** Empty for guests (requests without a token). */
    public static Optional<AuthUser> current() {
        if (SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken jwt) {
            return Optional.of(new AuthUser(
                    Long.valueOf(jwt.getToken().getSubject()),
                    Role.valueOf(jwt.getToken().getClaimAsString(TokenService.ROLE_CLAIM)),
                    jwt.getToken().hasClaim(TokenService.RESTAURANT_CLAIM)
                            ? ((Number) jwt.getToken().getClaim(TokenService.RESTAURANT_CLAIM)).longValue() : null));
        }
        return Optional.empty();
    }
}
