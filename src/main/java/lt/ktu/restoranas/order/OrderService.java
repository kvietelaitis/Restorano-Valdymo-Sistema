package lt.ktu.restoranas.order;

import lt.ktu.restoranas.common.NotFoundException;
import lt.ktu.restoranas.common.UnprocessableException;
import lt.ktu.restoranas.menu.MenuItem;
import lt.ktu.restoranas.menu.MenuItemRepository;
import lt.ktu.restoranas.order.OrderDtos.CreateOrderRequest;
import lt.ktu.restoranas.order.OrderDtos.OrderItemRequest;
import lt.ktu.restoranas.order.OrderDtos.UpdateOrderRequest;
import lt.ktu.restoranas.restaurant.Restaurant;
import lt.ktu.restoranas.restaurant.RestaurantService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class OrderService {

    private final OrderRepository orders;
    private final MenuItemRepository menuItems;
    private final RestaurantService restaurants;

    public OrderService(OrderRepository orders, MenuItemRepository menuItems, RestaurantService restaurants) {
        this.orders = orders;
        this.menuItems = menuItems;
        this.restaurants = restaurants;
    }

    @Transactional(readOnly = true)
    public List<Order> findAll(Long restaurantId, OrderStatus status) {
        restaurants.get(restaurantId);
        return status == null
                ? orders.findByRestaurantIdOrderByIdAsc(restaurantId)
                : orders.findByRestaurantIdAndStatusOrderByIdAsc(restaurantId, status);
    }

    @Transactional(readOnly = true)
    public Order get(Long restaurantId, Long orderId) {
        restaurants.get(restaurantId);
        return orders.findByIdAndRestaurantId(orderId, restaurantId)
                .orElseThrow(() -> NotFoundException.of("Order", orderId));
    }

    public Order create(Long restaurantId, CreateOrderRequest req) {
        Restaurant restaurant = restaurants.get(restaurantId);
        Order o = new Order();
        o.setRestaurant(restaurant);
        o.setTableNumber(req.tableNumber());
        o.setCustomerName(req.customerName());
        o.setNote(req.note());
        o.setStatus(OrderStatus.PENDING);
        o.replaceItems(resolveItems(restaurantId, req.items()));
        return orders.save(o);
    }

    public Order update(Long restaurantId, Long orderId, UpdateOrderRequest req) {
        Order o = get(restaurantId, orderId);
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
        orders.delete(get(restaurantId, orderId));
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
