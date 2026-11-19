package lt.ktu.restoranas.menu;

import jakarta.validation.Valid;
import lt.ktu.restoranas.menu.MenuItemDtos.MenuItemRequest;
import lt.ktu.restoranas.menu.MenuItemDtos.MenuItemResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping(value = "/api/restaurants/{restaurantId}/menu-items", produces = "application/json")
public class MenuItemController {

    private final MenuItemService service;

    public MenuItemController(MenuItemService service) {
        this.service = service;
    }

    @GetMapping
    public List<MenuItemResponse> list(@PathVariable Long restaurantId,
                                       @RequestParam(required = false) MenuCategory category) {
        return service.findAll(restaurantId, category).stream().map(MenuItemResponse::from).toList();
    }

    @GetMapping("/{menuItemId}")
    public MenuItemResponse get(@PathVariable Long restaurantId, @PathVariable Long menuItemId) {
        return MenuItemResponse.from(service.get(restaurantId, menuItemId));
    }

    @PostMapping(consumes = "application/json")
    public ResponseEntity<MenuItemResponse> create(@PathVariable Long restaurantId,
                                                   @Valid @RequestBody MenuItemRequest req) {
        MenuItem created = service.create(restaurantId, req);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(created.getId()).toUri();
        return ResponseEntity.created(location).body(MenuItemResponse.from(created));
    }

    @PutMapping(value = "/{menuItemId}", consumes = "application/json")
    public MenuItemResponse update(@PathVariable Long restaurantId, @PathVariable Long menuItemId,
                                   @Valid @RequestBody MenuItemRequest req) {
        return MenuItemResponse.from(service.update(restaurantId, menuItemId, req));
    }

    @DeleteMapping("/{menuItemId}")
    public ResponseEntity<Void> delete(@PathVariable Long restaurantId, @PathVariable Long menuItemId) {
        service.delete(restaurantId, menuItemId);
        return ResponseEntity.noContent().build();
    }
}
