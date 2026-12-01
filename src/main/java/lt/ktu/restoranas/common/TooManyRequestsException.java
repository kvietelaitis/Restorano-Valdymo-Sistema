package lt.ktu.restoranas.common;

/** Too many attempts in a short time -> 429. */
public class TooManyRequestsException extends RuntimeException {
    public TooManyRequestsException(String message) {
        super(message);
    }
}
