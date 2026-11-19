package lt.ktu.restoranas.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/**
 * @param secret     HMAC-SHA256 signing key, at least 32 characters (set via JWT_SECRET in production)
 * @param issuer     "iss" claim written to and required in every access token
 * @param accessTtl  lifetime of an access token
 * @param refreshTtl lifetime of a refresh token
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secret, String issuer, Duration accessTtl, Duration refreshTtl) {
    public JwtProperties {
        if (secret == null || secret.length() < 32) {
            throw new IllegalArgumentException("app.jwt.secret must be at least 32 characters long");
        }
    }
}
