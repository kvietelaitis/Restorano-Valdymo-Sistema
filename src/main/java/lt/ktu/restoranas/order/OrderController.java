package lt.ktu.restoranas.order;

import jakarta.validation.Valid;
import lt.ktu.restoranas.order.OrderDtos.CreateOrderRequest;
import lt.ktu.restoranas.order.OrderDtos.OrderItemResponse;
import lt.ktu.restoranas.order.OrderDtos.OrderResponse;
import lt.ktu.restoranas.order.OrderDtos.UpdateOrderRequest;
import lt.ktu.restoranas.security.AuthUser;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping(value = "/api/restaurants/{restaurantId}/orders", produces = "application/json")
public class OrderController {

    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<OrderResponse> list(@PathVariable Long restaurantId,
                                    @RequestParam(required = false) OrderStatus status) {
        return service.findAll(restaurantId, status, caller()).stream().map(OrderResponse::from).toList();
    }

    @GetMapping("/{orderId}")
    public OrderResponse get(@PathVariable Long restaurantId, @PathVariable Long orderId) {
        return OrderResponse.from(service.get(restaurantId, orderId, caller()));
    }

    /** Hierarchical: all items of a specific order. */
    @GetMapping("/{orderId}/items")
    public List<OrderItemResponse> items(@PathVariable Long restaurantId, @PathVariable Long orderId) {
        return service.get(restaurantId, orderId, caller()).getItems().stream().map(OrderItemResponse::from).toList();
    }

    @PostMapping(consumes = "application/json")
    public ResponseEntity<OrderResponse> create(@PathVariable Long restaurantId,
                                                @Valid @RequestBody CreateOrderRequest req) {
        Order created = service.create(restaurantId, req, AuthUser.current());
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(created.getId()).toUri();
        return ResponseEntity.created(location).body(OrderResponse.from(created));
    }

    @PutMapping(value = "/{orderId}", consumes = "application/json")
    public OrderResponse update(@PathVariable Long restaurantId, @PathVariable Long orderId,
                                @Valid @RequestBody UpdateOrderRequest req) {
        return OrderResponse.from(service.update(restaurantId, orderId, req, caller()));
    }

    @DeleteMapping("/{orderId}")
    public ResponseEntity<Void> delete(@PathVariable Long restaurantId, @PathVariable Long orderId) {
        service.delete(restaurantId, orderId);
        return ResponseEntity.noContent().build();
    }

    /** GET/PUT require a token (enforced in SecurityConfig), so the caller is always present here. */
    private static AuthUser caller() {
        return AuthUser.current().orElseThrow();
    }
}
