package lt.ktu.restoranas.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public final class OrderDtos {
    private OrderDtos() {
    }

    public record OrderItemRequest(
            @NotNull Long menuItemId,
            @NotNull @Min(1) @Max(50) Integer quantity
    ) {
    }

    /**
     * Body for POST – a new order always starts as PENDING.
     * qrToken – token from the table's QR code; when given, the table is taken from it (source = QR).
     */
    public record CreateOrderRequest(
            @Min(1) @Max(999) Integer tableNumber,
            @Size(max = 64) String qrToken,
            @Size(max = 100) String customerName,
            @Size(max = 500) String note,
            @NotEmpty @Size(max = 50) List<@Valid @NotNull OrderItemRequest> items
    ) {
    }

    /**
     * Body for PUT. {@code items} may be omitted to keep the current items;
     * items can only be changed while the order is PENDING.
     */
    public record UpdateOrderRequest(
            @Min(1) @Max(999) Integer tableNumber,
            @Size(max = 100) String customerName,
            @Size(max = 500) String note,
            @NotNull OrderStatus status,
            @Size(min = 1, max = 50) List<@Valid @NotNull OrderItemRequest> items
    ) {
    }

    public record OrderItemResponse(
            Long id,
            Long menuItemId,
            String name,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal
    ) {
        public static OrderItemResponse from(OrderItem i) {
            return new OrderItemResponse(i.getId(), i.getMenuItemId(), i.getName(), i.getUnitPrice(),
                    i.getQuantity(), i.getLineTotal());
        }
    }

    public record OrderResponse(
            Long id,
            Long restaurantId,
            Long customerId,
            Long tableId,
            Integer tableNumber,
            OrderSource source,
            String createdByName,
            String customerName,
            String note,
            OrderStatus status,
            List<OrderItemResponse> items,
            BigDecimal total,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt
    ) {
        public static OrderResponse from(Order o) {
            return new OrderResponse(o.getId(), o.getRestaurant().getId(),
                    o.getCustomer() == null ? null : o.getCustomer().getId(),
                    o.getDiningTable() == null ? null : o.getDiningTable().getId(), o.getTableNumber(), o.getSource(),
                    o.getCreatedBy() == null ? null : o.getCreatedBy().getName(), o.getCustomerName(),
                    o.getNote(), o.getStatus(), o.getItems().stream().map(OrderItemResponse::from).toList(),
                    o.getTotal(), o.getCreatedAt(), o.getUpdatedAt());
        }
    }
}
