package lt.ktu.restoranas.auth;

import jakarta.validation.Valid;
import lt.ktu.restoranas.auth.AuthDtos.*;
import lt.ktu.restoranas.common.UnauthorizedException;
import lt.ktu.restoranas.security.AuthUser;
import lt.ktu.restoranas.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping(value = "/api/auth", produces = "application/json")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping(value = "/register", consumes = "application/json")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest req) {
        User user = service.register(req);
        return ResponseEntity.created(ServletUriComponentsBuilder.fromCurrentContextPath().path("/api/auth/me").build().toUri())
                .body(UserResponse.from(user));
    }

    @PostMapping(value = "/login", consumes = "application/json")
    public TokenResponse login(@Valid @RequestBody LoginRequest req) {
        return service.login(req);
    }

    @PostMapping(value = "/refresh", consumes = "application/json")
    public TokenResponse refresh(@Valid @RequestBody RefreshRequest req) {
        return service.refresh(req);
    }

    @PostMapping(value = "/logout", consumes = "application/json")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@Valid @RequestBody RefreshRequest req) {
        service.logout(req);
    }

    @GetMapping("/me")
    public UserResponse me() {
        AuthUser caller = AuthUser.current().orElseThrow(() -> new UnauthorizedException("Authentication required"));
        return UserResponse.from(service.get(caller.id()));
    }
}
