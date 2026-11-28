package lt.ktu.restoranas.restaurant;

import lt.ktu.restoranas.common.NotFoundException;
import lt.ktu.restoranas.menu.MenuItemRepository;
import lt.ktu.restoranas.order.OrderRepository;
import lt.ktu.restoranas.restaurant.RestaurantDtos.RestaurantRequest;
import lt.ktu.restoranas.table.DiningTableRepository;
import lt.ktu.restoranas.user.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class RestaurantService {

    private final RestaurantRepository restaurants;
    private final MenuItemRepository menuItems;
    private final OrderRepository orders;
    private final DiningTableRepository tables;
    private final UserRepository users;

    public RestaurantService(RestaurantRepository restaurants, MenuItemRepository menuItems, OrderRepository orders,
                             DiningTableRepository tables, UserRepository users) {
        this.restaurants = restaurants;
        this.menuItems = menuItems;
        this.orders = orders;
        this.tables = tables;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<Restaurant> findAll() {
        return restaurants.findAll(Sort.by("id"));
    }

    @Transactional(readOnly = true)
    public Restaurant get(Long id) {
        return restaurants.findById(id).orElseThrow(() -> NotFoundException.of("Restaurant", id));
    }

    public Restaurant create(RestaurantRequest req) {
        Restaurant r = new Restaurant();
        apply(r, req);
        return restaurants.save(r);
    }

    public Restaurant update(Long id, RestaurantRequest req) {
        Restaurant r = get(id);
        apply(r, req);
        return r;
    }

    /** Deleting a restaurant also deletes its orders, tables and menu items; its waiters lose their workplace. */
    public void delete(Long id) {
        Restaurant r = get(id);
        orders.deleteAll(orders.findByRestaurantIdOrderByIdAsc(id));
        tables.deleteAll(tables.findByRestaurantIdOrderByNumberAsc(id));
        menuItems.deleteAll(menuItems.findByRestaurantIdOrderByIdAsc(id));
        users.clearWorkplace(id);
        restaurants.delete(r);
    }

    private static void apply(Restaurant r, RestaurantRequest req) {
        r.setName(req.name().trim());
        r.setDescription(req.description());
        r.setAddress(req.address().trim());
        r.setPhone(req.phone());
        r.setEmail(req.email());
        r.setOpeningHours(req.openingHours());
    }
}
