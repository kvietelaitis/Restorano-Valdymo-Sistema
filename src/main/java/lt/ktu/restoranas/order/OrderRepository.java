package lt.ktu.restoranas.order;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    /** Orders of a restaurant; customerId and status are optional filters (null = any). */
    @EntityGraph(attributePaths = {"items", "customer", "diningTable", "createdBy"}) // one query, not one per order
    @Query("""
            select o from Order o
            where o.restaurant.id = :restaurantId
              and (:customerId is null or o.customer.id = :customerId)
              and (:status is null or o.status = :status)
            order by o.id""")
    List<Order> search(Long restaurantId, Long customerId, OrderStatus status);

    Optional<Order> findByIdAndRestaurantId(Long id, Long restaurantId);

    @EntityGraph(attributePaths = {"items", "customer", "diningTable", "createdBy"})
    List<Order> findByDiningTableIdOrderByIdDesc(Long tableId);

    @Modifying
    @Query("update Order o set o.diningTable = null where o.diningTable.id = :tableId")
    int detachTable(Long tableId);
}
