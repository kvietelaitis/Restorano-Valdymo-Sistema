package lt.ktu.restoranas.restaurant;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class RestaurantDtos {
    private RestaurantDtos() {
    }

    /** Body for POST and PUT (PUT replaces the whole resource). */
    public record RestaurantRequest(
            @NotBlank @Size(max = 100) String name,
            @Size(max = 1000) String description,
            @NotBlank @Size(max = 200) String address,
            @Size(max = 30) @Pattern(regexp = "^\\+?[0-9 ()-]{5,30}$", message = "must be a valid phone number") String phone,
            @Size(max = 100) @Email String email,
            @Size(max = 200) String openingHours
    ) {
    }

    public record RestaurantResponse(
            Long id,
            String name,
            String description,
            String address,
            String phone,
            String email,
            String openingHours
    ) {
        public static RestaurantResponse from(Restaurant r) {
            return new RestaurantResponse(r.getId(), r.getName(), r.getDescription(), r.getAddress(),
                    r.getPhone(), r.getEmail(), r.getOpeningHours());
        }
    }
}
