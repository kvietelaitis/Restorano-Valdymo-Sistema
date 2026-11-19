package lt.ktu.restoranas.menu;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findByRestaurantIdOrderByIdAsc(Long restaurantId);

    List<MenuItem> findByRestaurantIdAndCategoryOrderByIdAsc(Long restaurantId, MenuCategory category);

    Optional<MenuItem> findByIdAndRestaurantId(Long id, Long restaurantId);
}
