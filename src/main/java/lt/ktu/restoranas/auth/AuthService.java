package lt.ktu.restoranas.auth;

import lt.ktu.restoranas.auth.AuthDtos.*;
import lt.ktu.restoranas.common.ConflictException;
import lt.ktu.restoranas.common.NotFoundException;
import lt.ktu.restoranas.common.TooManyRequestsException;
import lt.ktu.restoranas.common.UnauthorizedException;
import lt.ktu.restoranas.security.JwtProperties;
import lt.ktu.restoranas.security.TokenService;
import lt.ktu.restoranas.user.Role;
import lt.ktu.restoranas.user.User;
import lt.ktu.restoranas.user.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Transactional
public class AuthService {

    private static final SecureRandom RANDOM = new SecureRandom();
    static final int MAX_FAILED_LOGINS = 5;
    private static final Duration LOCKOUT = Duration.ofMinutes(5);

    private final UserRepository users;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final JwtProperties props;
    /** Compared against when the e-mail is unknown, so response time does not reveal which e-mails exist. */
    private final String dummyHash;
    /**
     * Failed logins per e-mail. shortcut: in-memory, so it resets on restart and is per instance;
     * move it to the database (or Redis) if the API ever runs as several instances.
     */
    private final Map<String, FailedLogins> failedLogins = new ConcurrentHashMap<>();

    private record FailedLogins(int count, Instant last) {
        boolean expired(Instant now) {
            return last.plus(LOCKOUT).isBefore(now);
        }
    }

    public AuthService(UserRepository users, RefreshTokenRepository refreshTokens, PasswordEncoder passwordEncoder,
                       TokenService tokenService, JwtProperties props) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
        this.props = props;
        this.dummyHash = passwordEncoder.encode("dummy-password");
    }

    /** Public registration always creates a CLIENT; admins are created by the system. */
    public User register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("email", "a user with this e-mail is already registered");
        }
        User u = new User();
        u.setEmail(email);
        u.setName(req.name().trim());
        u.setPasswordHash(passwordEncoder.encode(req.password()));
        u.setRole(Role.CLIENT);
        return users.save(u);
    }

    /** After MAX_FAILED_LOGINS wrong passwords for one e-mail, further attempts are refused for LOCKOUT. */
    public TokenResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        Instant now = Instant.now();
        FailedLogins failed = failedLogins.get(email);
        if (failed != null && failed.count() >= MAX_FAILED_LOGINS && !failed.expired(now)) {
            throw new TooManyRequestsException("Too many failed login attempts. Try again in a few minutes.");
        }
        User user = users.findByEmailIgnoreCase(email).orElse(null);
        String hash = user != null ? user.getPasswordHash() : dummyHash;
        if (!passwordEncoder.matches(req.password(), hash) || user == null) {
            if (failedLogins.size() > 10_000) {
                failedLogins.clear(); // bound memory if someone sprays random e-mails
            }
            failedLogins.merge(email, new FailedLogins(1, now),
                    (old, one) -> old.expired(now) ? one : new FailedLogins(old.count() + 1, now));
            throw new UnauthorizedException("Invalid e-mail or password");
        }
        failedLogins.remove(email);
        return issueTokens(user);
    }

    /** Exchanges a valid refresh token for a new token pair; the old refresh token is revoked (rotation). */
    public TokenResponse refresh(RefreshRequest req) {
        RefreshToken token = refreshTokens.findByTokenHash(hash(req.refreshToken()))
                .filter(RefreshToken::isActive)
                .orElseThrow(() -> new UnauthorizedException("Refresh token is invalid, expired or revoked"));
        token.revoke();
        return issueTokens(token.getUser());
    }

    /** Revokes the refresh token. Idempotent: an unknown or already revoked token is not an error. */
    public void logout(RefreshRequest req) {
        refreshTokens.findByTokenHash(hash(req.refreshToken())).ifPresent(RefreshToken::revoke);
    }

    @Transactional(readOnly = true)
    public User get(Long id) {
        return users.findById(id).orElseThrow(() -> NotFoundException.of("User", id));
    }

    private TokenResponse issueTokens(User user) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String refresh = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        refreshTokens.save(new RefreshToken(user, hash(refresh), OffsetDateTime.now().plus(props.refreshTtl())));
        return new TokenResponse(tokenService.createAccessToken(user), refresh, "Bearer",
                tokenService.accessTtlSeconds(), UserResponse.from(user));
    }

    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
