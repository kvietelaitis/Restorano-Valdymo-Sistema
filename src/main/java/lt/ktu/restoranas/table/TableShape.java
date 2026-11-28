package lt.ktu.restoranas.table;

/** How the table is drawn on the floor plan. */
public enum TableShape {
    ROUND, SQUARE, RECT;

    /** Sensible default for a number of seats. */
    public static TableShape forSeats(int seats) {
        return seats >= 6 ? RECT : SQUARE;
    }
}
