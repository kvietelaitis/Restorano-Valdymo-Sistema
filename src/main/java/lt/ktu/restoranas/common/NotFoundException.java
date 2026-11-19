package lt.ktu.restoranas.common;

/** Resource could not be found -> 404. */
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }

    public static NotFoundException of(String resource, Long id) {
        return new NotFoundException(resource + " with id " + id + " was not found");
    }
}
