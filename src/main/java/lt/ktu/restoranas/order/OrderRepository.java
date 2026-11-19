package lt.ktu.restoranas.order;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByRestaurantIdOrderByIdAsc(Long restaurantId);

    List<Order> findByRestaurantIdAndStatusOrderByIdAsc(Long restaurantId, OrderStatus status);

    List<Order> findByRestaurantIdAndCustomerIdOrderByIdAsc(Long restaurantId, Long customerId);

    List<Order> findByRestaurantIdAndCustomerIdAndStatusOrderByIdAsc(Long restaurantId, Long customerId, OrderStatus status);

    Optional<Order> findByIdAndRestaurantId(Long id, Long restaurantId);
}
