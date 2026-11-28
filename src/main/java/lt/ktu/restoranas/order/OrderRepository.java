package lt.ktu.restoranas.order;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByRestaurantIdOrderByIdAsc(Long restaurantId);

    List<Order> findByRestaurantIdAndStatusOrderByIdAsc(Long restaurantId, OrderStatus status);

    List<Order> findByRestaurantIdAndCustomerIdOrderByIdAsc(Long restaurantId, Long customerId);

    List<Order> findByRestaurantIdAndCustomerIdAndStatusOrderByIdAsc(Long restaurantId, Long customerId, OrderStatus status);

    Optional<Order> findByIdAndRestaurantId(Long id, Long restaurantId);

    List<Order> findByDiningTableIdOrderByIdDesc(Long tableId);

    @Modifying
    @Query("update Order o set o.diningTable = null where o.diningTable.id = :tableId")
    int detachTable(Long tableId);
}
