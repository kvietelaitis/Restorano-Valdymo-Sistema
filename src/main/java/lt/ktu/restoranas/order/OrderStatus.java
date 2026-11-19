package lt.ktu.restoranas.order;

/** PENDING = submitted by client, not yet accepted by the restaurant. */
public enum OrderStatus {
    PENDING, ACCEPTED, PREPARING, READY, SERVED, CANCELLED;

    public boolean isClosed() {
        return this == SERVED || this == CANCELLED;
    }
}
