package lt.ktu.restoranas.security;

import lt.ktu.restoranas.user.User;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

/** Issues signed (HS256) JWT access tokens. The user's role is stored inside the token. */
@Service
public class TokenService {

    public static final String ROLE_CLAIM = "role";
    /** Workplace of a WAITER. */
    public static final String RESTAURANT_CLAIM = "restaurantId";

    private final JwtEncoder encoder;
    private final JwtProperties props;

    public TokenService(JwtEncoder encoder, JwtProperties props) {
        this.encoder = encoder;
        this.props = props;
    }

    public String createAccessToken(User user) {
        Instant now = Instant.now();
        JwtClaimsSet.Builder builder = JwtClaimsSet.builder()
                .issuer(props.issuer())
                .subject(String.valueOf(user.getId()))
                .id(UUID.randomUUID().toString())
                .issuedAt(now)
                .expiresAt(now.plus(props.accessTtl()))
                .claim("email", user.getEmail())
                .claim("name", user.getName())
                .claim(ROLE_CLAIM, user.getRole().name());
        if (user.getWorkplace() != null) {
            builder.claim(RESTAURANT_CLAIM, user.getWorkplace().getId());
        }
        JwtClaimsSet claims = builder.build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).type("JWT").build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public long accessTtlSeconds() {
        return props.accessTtl().toSeconds();
    }
}
