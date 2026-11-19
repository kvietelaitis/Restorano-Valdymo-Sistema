package lt.ktu.restoranas.common;

/** Missing / invalid credentials -> 401. */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
