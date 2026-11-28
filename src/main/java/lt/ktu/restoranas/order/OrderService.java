package lt.ktu.restoranas.order;

import lt.ktu.restoranas.common.ForbiddenException;
import lt.ktu.restoranas.common.NotFoundException;
import lt.ktu.restoranas.common.UnprocessableException;
import lt.ktu.restoranas.menu.MenuItem;
import lt.ktu.restoranas.menu.MenuItemRepository;
import lt.ktu.restoranas.order.OrderDtos.CreateOrderRequest;
import lt.ktu.restoranas.order.OrderDtos.OrderItemRequest;
import lt.ktu.restoranas.order.OrderDtos.UpdateOrderRequest;
import lt.ktu.restoranas.restaurant.Restaurant;
import lt.ktu.restoranas.restaurant.RestaurantService;
import lt.ktu.restoranas.security.AuthUser;
import lt.ktu.restoranas.table.DiningTable;
import lt.ktu.restoranas.table.DiningTableRepository;
import lt.ktu.restoranas.user.Role;
import lt.ktu.restoranas.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * Authorization rules for orders (role checks are in SecurityConfig, ownership checks are here):
 * <ul>
 *   <li>guest – may only submit an order (from the website or by scanning a table's QR code)</li>
 *   <li>CLIENT – submits orders linked to their account, sees only their own orders, may edit
 *       their own order and cancel it only while it is PENDING (not yet accepted)</li>
 *   <li>WAITER – sees and manages all orders of the restaurant they work in, enters orders for tables</li>
 *   <li>ADMIN – sees and manages all orders</li>
 * </ul>
 * The order source is decided by the server: staff → STAFF, valid QR token → QR, otherwise ONLINE.
 */
@Service
@Transactional
public class OrderService {

    private final OrderRepository orders;
    private final MenuItemRepository menuItems;
    private final RestaurantService restaurants;
    private final UserRepository users;
    private final DiningTableRepository tables;

    public OrderService(OrderRepository orders, MenuItemRepository menuItems, RestaurantService restaurants,
                        UserRepository users, DiningTableRepository tables) {
        this.orders = orders;
        this.menuItems = menuItems;
        this.restaurants = restaurants;
        this.users = users;
        this.tables = tables;
    }

    /** Staff: all orders of the restaurant; client: only their own. */
    @Transactional(readOnly = true)
    public List<Order> findAll(Long restaurantId, OrderStatus status, AuthUser caller) {
        restaurants.get(restaurantId);
        if (caller.isStaffOf(restaurantId)) {
            return status == null
                    ? orders.findByRestaurantIdOrderByIdAsc(restaurantId)
                    : orders.findByRestaurantIdAndStatusOrderByIdAsc(restaurantId, status);
        }
        if (caller.role() != Role.CLIENT) {
            throw new ForbiddenException("waiters can only see orders of the restaurant they work in");
        }
        return status == null
                ? orders.findByRestaurantIdAndCustomerIdOrderByIdAsc(restaurantId, caller.id())
                : orders.findByRestaurantIdAndCustomerIdAndStatusOrderByIdAsc(restaurantId, caller.id(), status);
    }

    @Transactional(readOnly = true)
    public List<Order> findByTable(DiningTable table) {
        return orders.findByDiningTableIdOrderByIdDesc(table.getId());
    }

    @Transactional(readOnly = true)
    public Order get(Long restaurantId, Long orderId, AuthUser caller) {
        Order o = find(restaurantId, orderId);
        requireAccess(o, caller);
        return o;
    }

    /** caller is empty for guests. */
    public Order create(Long restaurantId, CreateOrderRequest req, Optional<AuthUser> caller) {
        Restaurant restaurant = restaurants.get(restaurantId);
        Order o = new Order();
        o.setRestaurant(restaurant);

        boolean staff = caller.map(c -> c.isStaffOf(restaurantId)).orElse(false);
        if (caller.map(c -> c.role() == Role.WAITER).orElse(false) && !staff) {
            throw new ForbiddenException("waiters can only enter orders for the restaurant they work in");
        }

        if (staff) {
            o.setSource(OrderSource.STAFF);
            o.setCreatedBy(users.findById(caller.get().id()).orElse(null));
            o.assignTable(resolveTable(restaurantId, req.tableNumber()));
        } else if (req.qrToken() != null && !req.qrToken().isBlank()) {
            DiningTable t = tables.findByQrToken(req.qrToken())
                    .filter(x -> x.getRestaurant().getId().equals(restaurantId))
                    .orElseThrow(() -> new UnprocessableException("qrToken", "QR code does not belong to a table of this restaurant"));
            o.setSource(OrderSource.QR);
            o.assignTable(t);
        } else {
            o.setSource(OrderSource.ONLINE);
            o.assignTable(resolveTable(restaurantId, req.tableNumber()));
        }

        caller.filter(c -> c.role() == Role.CLIENT)
                .flatMap(c -> users.findById(c.id()))
                .ifPresent(customer -> {
                    o.setCustomer(customer);
                    o.setCustomerName(customer.getName());
                });
        if (req.customerName() != null) {
            o.setCustomerName(req.customerName());
        }
        o.setNote(req.note());
        o.setStatus(OrderStatus.PENDING);
        o.replaceItems(resolveItems(restaurantId, req.items()));
        return orders.save(o);
    }

    public Order update(Long restaurantId, Long orderId, UpdateOrderRequest req, AuthUser caller) {
        Order o = get(restaurantId, orderId, caller);
        if (!caller.isStaffOf(restaurantId)) {
            if (req.status() != OrderStatus.PENDING && req.status() != OrderStatus.CANCELLED) {
                throw new ForbiddenException("clients may only cancel an order; status " + req.status()
                        + " can only be set by staff");
            }
            if (o.getStatus() != OrderStatus.PENDING && req.status() != o.getStatus()) {
                throw new UnprocessableException("status", "order can no longer be cancelled: it has already been "
                        + o.getStatus());
            }
            if (o.getStatus() != OrderStatus.PENDING && changesDetails(o, req)) {
                throw new UnprocessableException("status", "order can only be edited while it is PENDING (current status: "
                        + o.getStatus() + ")");
            }
        }
        if (o.getStatus().isClosed() && req.status() != o.getStatus()) {
            throw new UnprocessableException("status",
                    "order is already " + o.getStatus() + " and its status can no longer be changed");
        }
        if (req.items() != null) {
            if (o.getStatus() != OrderStatus.PENDING) {
                throw new UnprocessableException("items",
                        "items can only be changed while the order is PENDING (current status: " + o.getStatus() + ")");
            }
            o.replaceItems(resolveItems(restaurantId, req.items()));
        }
        if (!Objects.equals(o.getTableNumber(), req.tableNumber())) {
            o.assignTable(resolveTable(restaurantId, req.tableNumber())); // (re)assign the order to a table
        }
        o.setCustomerName(req.customerName());
        o.setNote(req.note());
        o.setStatus(req.status());
        orders.flush(); // so updatedAt is set in the response
        return o;
    }

    public void delete(Long restaurantId, Long orderId) {
        orders.delete(find(restaurantId, orderId));
    }

    private Order find(Long restaurantId, Long orderId) {
        restaurants.get(restaurantId);
        return orders.findByIdAndRestaurantId(orderId, restaurantId)
                .orElseThrow(() -> NotFoundException.of("Order", orderId));
    }

    /** null = takeaway; otherwise the table must exist in this restaurant. */
    private DiningTable resolveTable(Long restaurantId, Integer number) {
        if (number == null) {
            return null;
        }
        return tables.findByRestaurantIdAndNumber(restaurantId, number)
                .orElseThrow(() -> new UnprocessableException("tableNumber",
                        "table " + number + " does not exist in this restaurant"));
    }

    private static void requireAccess(Order o, AuthUser caller) {
        if (caller.isStaffOf(o.getRestaurant().getId())) {
            return;
        }
        if (o.getCustomer() == null || !o.getCustomer().getId().equals(caller.id())) {
            throw new ForbiddenException("this order belongs to another user or restaurant");
        }
    }

    private static boolean changesDetails(Order o, UpdateOrderRequest req) {
        return !Objects.equals(o.getTableNumber(), req.tableNumber())
                || !Objects.equals(o.getCustomerName(), req.customerName())
                || !Objects.equals(o.getNote(), req.note());
    }

    private List<OrderItem> resolveItems(Long restaurantId, List<OrderItemRequest> requested) {
        List<OrderItem> result = new ArrayList<>();
        for (int i = 0; i < requested.size(); i++) {
            OrderItemRequest r = requested.get(i);
            String field = "items[" + i + "].menuItemId";
            MenuItem m = menuItems.findByIdAndRestaurantId(r.menuItemId(), restaurantId)
                    .orElseThrow(() -> new UnprocessableException(field,
                            "menu item " + r.menuItemId() + " does not exist in this restaurant's menu"));
            if (!m.isAvailable()) {
                throw new UnprocessableException(field, "menu item '" + m.getName() + "' is currently unavailable");
            }
            result.add(new OrderItem(m.getId(), m.getName(), m.getPrice(), r.quantity()));
        }
        return result;
    }
}
