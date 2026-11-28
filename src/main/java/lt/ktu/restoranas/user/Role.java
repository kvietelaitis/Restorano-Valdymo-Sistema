package lt.ktu.restoranas.user;

/**
 * Roles stored in the JWT "role" claim. A guest (svečias) is a request without a token.
 */
public enum Role {
    /** Registered customer (klientas). */
    CLIENT,
    /** Waiter (padavėjas) – works in one restaurant, sees its tables and orders and enters orders. */
    WAITER,
    /** Restaurant chain administrator (restorano administratorius). */
    ADMIN
}
