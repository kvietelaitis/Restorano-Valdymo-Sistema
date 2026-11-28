package lt.ktu.restoranas.table;

import jakarta.validation.Valid;
import lt.ktu.restoranas.order.OrderDtos.OrderResponse;
import lt.ktu.restoranas.order.OrderService;
import lt.ktu.restoranas.security.AuthUser;
import lt.ktu.restoranas.table.TableDtos.LayoutRequest;
import lt.ktu.restoranas.table.TableDtos.QrResolveResponse;
import lt.ktu.restoranas.table.TableDtos.TableRequest;
import lt.ktu.restoranas.table.TableDtos.TableResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;

@RestController
@RequestMapping(produces = "application/json")
public class TableController {

    private final TableService service;
    private final OrderService orders;

    public TableController(TableService service, OrderService orders) {
        this.service = service;
        this.orders = orders;
    }

    @GetMapping("/api/restaurants/{restaurantId}/tables")
    public List<TableResponse> list(@PathVariable Long restaurantId) {
        return service.findAll(restaurantId, caller()).stream().map(TableResponse::from).toList();
    }

    @GetMapping("/api/restaurants/{restaurantId}/tables/{tableId}")
    public TableResponse get(@PathVariable Long restaurantId, @PathVariable Long tableId) {
        return TableResponse.from(service.get(restaurantId, tableId, caller()));
    }

    /** Hierarchical: all orders of a specific table. */
    @GetMapping("/api/restaurants/{restaurantId}/tables/{tableId}/orders")
    public List<OrderResponse> orders(@PathVariable Long restaurantId, @PathVariable Long tableId) {
        DiningTable t = service.get(restaurantId, tableId, caller());
        return orders.findByTable(t).stream().map(OrderResponse::from).toList();
    }

    @PostMapping(value = "/api/restaurants/{restaurantId}/tables", consumes = "application/json")
    public ResponseEntity<TableResponse> create(@PathVariable Long restaurantId, @Valid @RequestBody TableRequest req) {
        DiningTable t = service.create(restaurantId, req);
        return ResponseEntity.created(ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(t.getId()).toUri())
                .body(TableResponse.from(t));
    }

    @PutMapping(value = "/api/restaurants/{restaurantId}/tables/{tableId}", consumes = "application/json")
    public TableResponse update(@PathVariable Long restaurantId, @PathVariable Long tableId, @Valid @RequestBody TableRequest req) {
        return TableResponse.from(service.update(restaurantId, tableId, req));
    }

    /** Saves the floor plan (positions of several tables at once). Admin only. */
    @PutMapping(value = "/api/restaurants/{restaurantId}/tables/layout", consumes = "application/json")
    public List<TableResponse> saveLayout(@PathVariable Long restaurantId, @Valid @RequestBody LayoutRequest req) {
        return service.saveLayout(restaurantId, req).stream().map(TableResponse::from).toList();
    }

    @DeleteMapping("/api/restaurants/{restaurantId}/tables/{tableId}")
    public ResponseEntity<Void> delete(@PathVariable Long restaurantId, @PathVariable Long tableId) {
        service.delete(restaurantId, tableId);
        return ResponseEntity.noContent().build();
    }

    /** Public: resolves the token from a table's QR code to its restaurant and table. */
    @GetMapping("/api/qr/{token}")
    public QrResolveResponse resolveQr(@PathVariable String token) {
        return QrResolveResponse.from(service.resolveQr(token));
    }

    private static AuthUser caller() {
        return AuthUser.current().orElseThrow();
    }
}
