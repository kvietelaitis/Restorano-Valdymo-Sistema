package lt.ktu.restoranas.table;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DiningTableRepository extends JpaRepository<DiningTable, Long> {

    List<DiningTable> findByRestaurantIdOrderByNumberAsc(Long restaurantId);

    Optional<DiningTable> findByIdAndRestaurantId(Long id, Long restaurantId);

    Optional<DiningTable> findByRestaurantIdAndNumber(Long restaurantId, int number);

    Optional<DiningTable> findByQrToken(String qrToken);

    boolean existsByRestaurantIdAndNumberAndIdNot(Long restaurantId, int number, Long id);

    boolean existsByRestaurantIdAndNumber(Long restaurantId, int number);
}
