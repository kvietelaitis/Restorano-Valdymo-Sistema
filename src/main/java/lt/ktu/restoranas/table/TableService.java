package lt.ktu.restoranas.table;

import lt.ktu.restoranas.common.ConflictException;
import lt.ktu.restoranas.common.ForbiddenException;
import lt.ktu.restoranas.common.NotFoundException;
import lt.ktu.restoranas.common.UnprocessableException;
import lt.ktu.restoranas.order.OrderRepository;
import lt.ktu.restoranas.restaurant.Restaurant;
import lt.ktu.restoranas.restaurant.RestaurantService;
import lt.ktu.restoranas.security.AuthUser;
import lt.ktu.restoranas.table.TableDtos.LayoutRequest;
import lt.ktu.restoranas.table.TableDtos.TablePosition;
import lt.ktu.restoranas.table.TableDtos.TableRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.HexFormat;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional
public class TableService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final DiningTableRepository tables;
    private final RestaurantService restaurants;
    private final OrderRepository orders;

    public TableService(DiningTableRepository tables, RestaurantService restaurants, OrderRepository orders) {
        this.tables = tables;
        this.restaurants = restaurants;
        this.orders = orders;
    }

    /** Admin, or a waiter of this restaurant. */
    public static void requireStaff(Long restaurantId, AuthUser caller) {
        if (!caller.isStaffOf(restaurantId)) {
            throw new ForbiddenException("only staff of this restaurant can access its tables");
        }
    }

    @Transactional(readOnly = true)
    public List<DiningTable> findAll(Long restaurantId, AuthUser caller) {
        restaurants.get(restaurantId);
        requireStaff(restaurantId, caller);
        return tables.findByRestaurantIdOrderByNumberAsc(restaurantId);
    }

    @Transactional(readOnly = true)
    public DiningTable get(Long restaurantId, Long tableId, AuthUser caller) {
        DiningTable t = find(restaurantId, tableId);
        requireStaff(restaurantId, caller);
        return t;
    }

    public DiningTable create(Long restaurantId, TableRequest req) {
        Restaurant r = restaurants.get(restaurantId);
        if (tables.existsByRestaurantIdAndNumber(restaurantId, req.number())) {
            throw new ConflictException("number", "table " + req.number() + " already exists in this restaurant");
        }
        DiningTable t = new DiningTable();
        t.setRestaurant(r);
        t.setQrToken(newToken());
        apply(t, req);
        return tables.save(t);
    }

    public DiningTable update(Long restaurantId, Long tableId, TableRequest req) {
        DiningTable t = find(restaurantId, tableId);
        if (tables.existsByRestaurantIdAndNumberAndIdNot(restaurantId, req.number(), tableId)) {
            throw new ConflictException("number", "table " + req.number() + " already exists in this restaurant");
        }
        apply(t, req);
        return t;
    }

    /**
     * Saves the floor plan: new positions (and rotations) of several tables at once. All tables must belong
     * to the restaurant; the whole layout is saved or nothing is.
     */
    public List<DiningTable> saveLayout(Long restaurantId, LayoutRequest req) {
        restaurants.get(restaurantId);
        Map<Long, DiningTable> own = tables.findByRestaurantIdOrderByNumberAsc(restaurantId).stream()
                .collect(Collectors.toMap(DiningTable::getId, Function.identity()));
        Set<Long> seen = new HashSet<>();
        for (int i = 0; i < req.tables().size(); i++) {
            TablePosition p = req.tables().get(i);
            if (!own.containsKey(p.id())) {
                throw new UnprocessableException("tables[" + i + "].id", "table " + p.id() + " does not belong to this restaurant");
            }
            if (!seen.add(p.id())) {
                throw new UnprocessableException("tables[" + i + "].id", "table " + p.id() + " is listed more than once");
            }
            validRotation(p.rotation(), "tables[" + i + "].rotation");
        }
        for (TablePosition p : req.tables()) {
            DiningTable t = own.get(p.id());
            t.setPosX(p.posX());
            t.setPosY(p.posY());
            if (p.rotation() != null) {
                t.setRotation(p.rotation());
            }
        }
        return tables.findByRestaurantIdOrderByNumberAsc(restaurantId);
    }

    /** Existing orders keep their table number, but lose the link to the deleted table. */
    public void delete(Long restaurantId, Long tableId) {
        DiningTable t = find(restaurantId, tableId);
        orders.detachTable(t.getId());
        tables.delete(t);
    }

    @Transactional(readOnly = true)
    public DiningTable resolveQr(String token) {
        return tables.findByQrToken(token)
                .orElseThrow(() -> new NotFoundException("QR code is not valid"));
    }

    private DiningTable find(Long restaurantId, Long tableId) {
        restaurants.get(restaurantId);
        return tables.findByIdAndRestaurantId(tableId, restaurantId)
                .orElseThrow(() -> NotFoundException.of("Table", tableId));
    }

    private static void apply(DiningTable t, TableRequest req) {
        if ((req.posX() == null) != (req.posY() == null)) {
            throw new UnprocessableException("posX", "posX and posY must be given together");
        }
        validRotation(req.rotation(), "rotation");
        t.setNumber(req.number());
        t.setSeats(req.seats());
        t.setZone(req.zone() == null || req.zone().isBlank() ? null : req.zone().trim());
        t.setPosX(req.posX());
        t.setPosY(req.posY());
        t.setShape(req.shape() != null ? req.shape() : TableShape.forSeats(req.seats()));
        t.setRotation(req.rotation() == null ? 0 : req.rotation());
    }

    private static void validRotation(Integer rotation, String field) {
        if (rotation != null && rotation != 0 && rotation != 90) {
            throw new UnprocessableException(field, "rotation must be 0 or 90");
        }
    }

    public static String newToken() {
        byte[] b = new byte[12];
        RANDOM.nextBytes(b);
        return HexFormat.of().formatHex(b);
    }
}
