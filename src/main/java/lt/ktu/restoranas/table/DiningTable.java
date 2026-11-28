package lt.ktu.restoranas.table;

import jakarta.persistence.*;
import lt.ktu.restoranas.restaurant.Restaurant;

/** A physical table in a restaurant. Its QR code links to /qr/{qrToken}. */
@Entity
@Table(name = "dining_tables", uniqueConstraints = @UniqueConstraint(columnNames = {"restaurant_id", "number"}))
public class DiningTable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "restaurant_id", nullable = false)
    private Restaurant restaurant;

    @Column(nullable = false)
    private int number;

    @Column(nullable = false)
    private int seats;

    /** e.g. "Salė", "Terasa", "Prie lango". */
    @Column(length = 50)
    private String zone;

    /**
     * Position of the table's centre on the floor plan, in thousandths of the plan's width / height
     * (0–1000). null = not placed yet (the UI places it automatically).
     */
    @Column(name = "pos_x")
    private Integer posX;

    @Column(name = "pos_y")
    private Integer posY;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TableShape shape = TableShape.SQUARE;

    /** 0 or 90 degrees. */
    @Column(nullable = false)
    private int rotation;

    /** Random, unguessable token printed in the table's QR code. */
    @Column(name = "qr_token", nullable = false, unique = true, length = 32)
    private String qrToken;

    public Long getId() { return id; }
    public Restaurant getRestaurant() { return restaurant; }
    public void setRestaurant(Restaurant restaurant) { this.restaurant = restaurant; }
    public int getNumber() { return number; }
    public void setNumber(int number) { this.number = number; }
    public int getSeats() { return seats; }
    public void setSeats(int seats) { this.seats = seats; }
    public String getZone() { return zone; }
    public void setZone(String zone) { this.zone = zone; }
    public Integer getPosX() { return posX; }
    public void setPosX(Integer posX) { this.posX = posX; }
    public Integer getPosY() { return posY; }
    public void setPosY(Integer posY) { this.posY = posY; }
    public TableShape getShape() { return shape; }
    public void setShape(TableShape shape) { this.shape = shape; }
    public int getRotation() { return rotation; }
    public void setRotation(int rotation) { this.rotation = rotation; }
    public String getQrToken() { return qrToken; }
    public void setQrToken(String qrToken) { this.qrToken = qrToken; }
}
