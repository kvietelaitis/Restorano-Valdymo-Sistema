package lt.ktu.restoranas.menu;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public final class MenuItemDtos {
    private MenuItemDtos() {
    }

    /** Body for POST and PUT. */
    public record MenuItemRequest(
            @NotBlank @Size(max = 100) String name,
            @Size(max = 1000) String description,
            @NotNull @DecimalMin(value = "0.01") @DecimalMax(value = "9999.99")
            @Digits(integer = 4, fraction = 2) BigDecimal price,
            @NotNull MenuCategory category,
            Boolean available
    ) {
    }

    public record MenuItemResponse(
            Long id,
            Long restaurantId,
            String name,
            String description,
            BigDecimal price,
            MenuCategory category,
            boolean available
    ) {
        public static MenuItemResponse from(MenuItem m) {
            return new MenuItemResponse(m.getId(), m.getRestaurant().getId(), m.getName(), m.getDescription(),
                    m.getPrice(), m.getCategory(), m.isAvailable());
        }
    }
}
