package lt.ktu.restoranas.user;

/**
 * Roles stored in the JWT "role" claim. A guest (svečias) is a request without a token.
 */
public enum Role {
    /** Registered customer (klientas). */
    CLIENT,
    /** Restaurant chain administrator (restorano administratorius). */
    ADMIN
}
