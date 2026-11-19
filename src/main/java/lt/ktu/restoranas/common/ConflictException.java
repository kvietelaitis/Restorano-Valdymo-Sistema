package lt.ktu.restoranas.common;

/** Request conflicts with the current state (e.g. e-mail already registered) -> 409. */
public class ConflictException extends RuntimeException {
    private final String field;

    public ConflictException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
