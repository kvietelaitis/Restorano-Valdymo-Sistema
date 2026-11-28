package lt.ktu.restoranas.table;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class TableDtos {
    private TableDtos() {
    }

    /**
     * Body for POST and PUT. posX / posY – centre on the floor plan (0–1000, null = not placed),
     * shape – null = chosen from seats, rotation – 0 or 90.
     */
    public record TableRequest(
            @NotNull @Min(1) @Max(999) Integer number,
            @NotNull @Min(1) @Max(30) Integer seats,
            @Size(max = 50) String zone,
            @Min(0) @Max(1000) Integer posX,
            @Min(0) @Max(1000) Integer posY,
            TableShape shape,
            Integer rotation
    ) {
    }

    /** One table's new place on the floor plan (bulk layout save). */
    public record TablePosition(
            @NotNull Long id,
            @NotNull @Min(0) @Max(1000) Integer posX,
            @NotNull @Min(0) @Max(1000) Integer posY,
            Integer rotation
    ) {
    }

    public record LayoutRequest(@NotEmpty @Size(max = 500) List<@Valid @NotNull TablePosition> tables) {
    }

    public record TableResponse(Long id, Long restaurantId, int number, int seats, String zone,
                                Integer posX, Integer posY, TableShape shape, int rotation, String qrToken) {
        public static TableResponse from(DiningTable t) {
            return new TableResponse(t.getId(), t.getRestaurant().getId(), t.getNumber(), t.getSeats(), t.getZone(),
                    t.getPosX(), t.getPosY(), t.getShape(), t.getRotation(), t.getQrToken());
        }
    }

    /** What a guest's phone learns after scanning a table's QR code. */
    public record QrResolveResponse(Long restaurantId, String restaurantName, Long tableId, int tableNumber, String zone) {
        public static QrResolveResponse from(DiningTable t) {
            return new QrResolveResponse(t.getRestaurant().getId(), t.getRestaurant().getName(), t.getId(),
                    t.getNumber(), t.getZone());
        }
    }
}
