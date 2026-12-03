package lt.ktu.restoranas.security;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

import lt.ktu.restoranas.user.Role;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

import static lt.ktu.restoranas.user.Role.ADMIN;
import static lt.ktu.restoranas.user.Role.CLIENT;
import static lt.ktu.restoranas.user.Role.WAITER;

/**
 * Stateless JWT security. Role-level rules are declared here; ownership rules
 * (a client may only see / change their own orders) are enforced in {@code OrderService}.
 */
@Configuration
@EnableConfigurationProperties(JwtProperties.class)
public class SecurityConfig {

    private static final String RESTAURANTS = "/api/restaurants/**";
    private static final String ORDERS = "/api/restaurants/*/orders/**";
    private static final String TABLES = "/api/restaurants/*/tables/**";

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JsonSecurityErrorHandler errors) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        // Documentation
                        .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**", "/api-spec.yaml").permitAll()
                        // Authentication
                        .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login",
                                "/api/auth/refresh", "/api/auth/logout").permitAll()
                        .requestMatchers("/api/auth/me").authenticated()
                        // Orders: guests and clients can submit; reading/editing needs a login
                        // (clients are limited to their own orders in OrderService); deleting is admin-only
                        .requestMatchers(HttpMethod.POST, ORDERS).permitAll()
                        .requestMatchers(HttpMethod.GET, ORDERS).hasAnyRole(CLIENT.name(), WAITER.name(), ADMIN.name())
                        .requestMatchers(HttpMethod.PUT, ORDERS).hasAnyRole(CLIENT.name(), WAITER.name(), ADMIN.name())
                        .requestMatchers(HttpMethod.DELETE, ORDERS).hasRole(ADMIN.name())
                        // Tables: staff can view them (waiters only their restaurant – TableService), only admins change them
                        .requestMatchers(HttpMethod.GET, TABLES).hasAnyRole(WAITER.name(), ADMIN.name())
                        .requestMatchers(TABLES).hasRole(ADMIN.name())
                        // Resolving a table's QR code is public (guest's phone)
                        .requestMatchers(HttpMethod.GET, "/api/qr/*").permitAll()
                        // Restaurants and menu: everyone can read, only admins can change
                        .requestMatchers(HttpMethod.GET, RESTAURANTS).permitAll()
                        .requestMatchers(RESTAURANTS).hasRole(ADMIN.name())
                        // Unknown routes fall through to Spring MVC so they return 404, not 401
                        .anyRequest().permitAll())
                .oauth2ResourceServer(o -> o
                        .jwt(j -> j.jwtAuthenticationConverter(jwtAuthenticationConverter()))
                        .authenticationEntryPoint(errors)
                        .accessDeniedHandler(errors))
                .exceptionHandling(e -> e.authenticationEntryPoint(errors).accessDeniedHandler(errors));
        return http.build();
    }

    /** Maps the "role" claim (e.g. ADMIN) to the Spring authority ROLE_ADMIN. */
    private JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter roles = new JwtGrantedAuthoritiesConverter();
        roles.setAuthoritiesClaimName(TokenService.ROLE_CLAIM);
        roles.setAuthorityPrefix("ROLE_");
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(roles);
        return converter;
    }

    @Bean
    SecretKey jwtSigningKey(JwtProperties props) {
        return new SecretKeySpec(props.secret().getBytes(StandardCharsets.UTF_8), "HmacSHA256");
    }

    @Bean
    JwtEncoder jwtEncoder(SecretKey key) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(key));
    }

    @Bean
    JwtDecoder jwtDecoder(SecretKey key, JwtProperties props) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                JwtValidators.createDefaultWithIssuer(props.issuer()),
                new JwtClaimValidator<String>(TokenService.ROLE_CLAIM,
                        r -> r != null && Arrays.stream(Role.values()).anyMatch(x -> x.name().equals(r)))));
        return decoder;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
