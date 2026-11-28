package lt.ktu.restoranas.order;

/** How the order reached the kitchen. */
public enum OrderSource {
    /** Guest scanned the QR code on the table – table is taken from the code. */
    QR,
    /** Entered by a waiter (or admin) in the staff view. */
    STAFF,
    /** Placed on the website without a table QR code (takeaway or table number typed in). */
    ONLINE
}
