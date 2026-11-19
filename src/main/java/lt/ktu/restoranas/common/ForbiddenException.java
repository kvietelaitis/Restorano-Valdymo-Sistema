package lt.ktu.restoranas.common;

/** Authenticated, but not allowed to perform the action -> 403. */
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }
}
