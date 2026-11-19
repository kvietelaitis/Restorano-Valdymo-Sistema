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
 *   <li>guest – may only submit an order</li>
 *   <li>CLIENT – submits orders linked to their account, sees only their own orders, may edit
 *       their own order and cancel it only while it is PENDING (not yet accepted)</li>
 *   <li>ADMIN – sees and manages all orders</li>
 * </ul>
 */
@Service
@Transactional
public class OrderService {

    private final OrderRepository orders;
    private final MenuItemRepository menuItems;
    private final RestaurantService restaurants;
    private final UserRepository users;

    public OrderService(OrderRepository orders, MenuItemRepository menuItems, RestaurantService restaurants,
                        UserRepository users) {
        this.orders = orders;
        this.menuItems = menuItems;
        this.restaurants = restaurants;
        this.users = users;
    }

    /** Admin: all orders of the restaurant; client: only their own. */
    @Transactional(readOnly = true)
    public List<Order> findAll(Long restaurantId, OrderStatus status, AuthUser caller) {
        restaurants.get(restaurantId);
        if (caller.isAdmin()) {
            return status == null
                    ? orders.findByRestaurantIdOrderByIdAsc(restaurantId)
                    : orders.findByRestaurantIdAndStatusOrderByIdAsc(restaurantId, status);
        }
        return status == null
                ? orders.findByRestaurantIdAndCustomerIdOrderByIdAsc(restaurantId, caller.id())
                : orders.findByRestaurantIdAndCustomerIdAndStatusOrderByIdAsc(restaurantId, caller.id(), status);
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
        caller.filter(c -> c.role() == Role.CLIENT)
                .flatMap(c -> users.findById(c.id()))
                .ifPresent(customer -> {
                    o.setCustomer(customer);
                    o.setCustomerName(customer.getName());
                });
        o.setTableNumber(req.tableNumber());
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
        if (!caller.isAdmin()) {
            if (req.status() != OrderStatus.PENDING && req.status() != OrderStatus.CANCELLED) {
                throw new ForbiddenException("clients may only cancel an order; status " + req.status()
                        + " can only be set by an administrator");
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
        o.setTableNumber(req.tableNumber());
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

    private static void requireAccess(Order o, AuthUser caller) {
        if (caller.isAdmin()) {
            return;
        }
        if (o.getCustomer() == null || !o.getCustomer().getId().equals(caller.id())) {
            throw new ForbiddenException("this order belongs to another user");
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
