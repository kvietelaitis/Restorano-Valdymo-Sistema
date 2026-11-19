package lt.ktu.restoranas.restaurant;

import jakarta.validation.Valid;
import lt.ktu.restoranas.restaurant.RestaurantDtos.RestaurantRequest;
import lt.ktu.restoranas.restaurant.RestaurantDtos.RestaurantResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping(value = "/api/restaurants", produces = "application/json")
public class RestaurantController {

    private final RestaurantService service;

    public RestaurantController(RestaurantService service) {
        this.service = service;
    }

    @GetMapping
    public List<RestaurantResponse> list() {
        return service.findAll().stream().map(RestaurantResponse::from).toList();
    }

    @GetMapping("/{restaurantId}")
    public RestaurantResponse get(@PathVariable Long restaurantId) {
        return RestaurantResponse.from(service.get(restaurantId));
    }

    @PostMapping(consumes = "application/json")
    public ResponseEntity<RestaurantResponse> create(@Valid @RequestBody RestaurantRequest req) {
        Restaurant created = service.create(req);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(created.getId()).toUri();
        return ResponseEntity.created(location).body(RestaurantResponse.from(created));
    }

    @PutMapping(value = "/{restaurantId}", consumes = "application/json")
    public RestaurantResponse update(@PathVariable Long restaurantId, @Valid @RequestBody RestaurantRequest req) {
        return RestaurantResponse.from(service.update(restaurantId, req));
    }

    @DeleteMapping("/{restaurantId}")
    public ResponseEntity<Void> delete(@PathVariable Long restaurantId) {
        service.delete(restaurantId);
        return ResponseEntity.noContent().build();
    }
}
