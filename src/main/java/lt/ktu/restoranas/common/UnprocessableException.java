package lt.ktu.restoranas.common;

/** Request is syntactically valid but violates business rules -> 422. */
public class UnprocessableException extends RuntimeException {
    private final String field;

    public UnprocessableException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
