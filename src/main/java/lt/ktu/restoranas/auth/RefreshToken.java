package lt.ktu.restoranas.auth;

import jakarta.persistence.*;
import lt.ktu.restoranas.user.User;

import java.time.OffsetDateTime;

/**
 * Server-side record of an issued refresh token. Only the SHA-256 hash of the token is stored,
 * so a database leak does not expose usable tokens. Revoked on logout and on rotation (refresh).
 */
@Entity
@Table(name = "refresh_tokens")
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(name = "expires_at", nullable = false)
    private OffsetDateTime expiresAt;

    @Column(nullable = false)
    private boolean revoked;

    protected RefreshToken() {
    }

    public RefreshToken(User user, String tokenHash, OffsetDateTime expiresAt) {
        this.user = user;
        this.tokenHash = tokenHash;
        this.expiresAt = expiresAt;
    }

    public boolean isActive() {
        return !revoked && expiresAt.isAfter(OffsetDateTime.now());
    }

    public void revoke() {
        revoked = true;
    }

    public User getUser() { return user; }
}
