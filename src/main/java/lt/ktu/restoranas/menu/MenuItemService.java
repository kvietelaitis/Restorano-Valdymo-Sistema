package lt.ktu.restoranas.menu;

import lt.ktu.restoranas.common.NotFoundException;
import lt.ktu.restoranas.menu.MenuItemDtos.MenuItemRequest;
import lt.ktu.restoranas.restaurant.Restaurant;
import lt.ktu.restoranas.restaurant.RestaurantService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MenuItemService {

    private final MenuItemRepository menuItems;
    private final RestaurantService restaurants;

    public MenuItemService(MenuItemRepository menuItems, RestaurantService restaurants) {
        this.menuItems = menuItems;
        this.restaurants = restaurants;
    }

    @Transactional(readOnly = true)
    public List<MenuItem> findAll(Long restaurantId, MenuCategory category) {
        restaurants.get(restaurantId); // 404 if restaurant does not exist
        return category == null
                ? menuItems.findByRestaurantIdOrderByIdAsc(restaurantId)
                : menuItems.findByRestaurantIdAndCategoryOrderByIdAsc(restaurantId, category);
    }

    @Transactional(readOnly = true)
    public MenuItem get(Long restaurantId, Long menuItemId) {
        restaurants.get(restaurantId);
        return menuItems.findByIdAndRestaurantId(menuItemId, restaurantId)
                .orElseThrow(() -> NotFoundException.of("Menu item", menuItemId));
    }

    public MenuItem create(Long restaurantId, MenuItemRequest req) {
        Restaurant restaurant = restaurants.get(restaurantId);
        MenuItem m = new MenuItem();
        m.setRestaurant(restaurant);
        apply(m, req);
        return menuItems.save(m);
    }

    public MenuItem update(Long restaurantId, Long menuItemId, MenuItemRequest req) {
        MenuItem m = get(restaurantId, menuItemId);
        apply(m, req);
        return m;
    }

    public void delete(Long restaurantId, Long menuItemId) {
        menuItems.delete(get(restaurantId, menuItemId));
    }

    private static void apply(MenuItem m, MenuItemRequest req) {
        m.setName(req.name().trim());
        m.setDescription(req.description());
        m.setPrice(req.price());
        m.setCategory(req.category());
        m.setAvailable(req.available() == null || req.available());
    }
}
