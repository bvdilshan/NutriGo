package com.stayhe.api.model;

import java.util.EnumSet;
import java.util.Set;

/**
 * Fulfillment lifecycle states for a Stayhe order.
 * Enforces sequential progression from ORDER_RECEIVED through DELIVERED,
 * with cancellation allowed only prior to dispatch.
 */
public enum OrderStatus {
    ORDER_RECEIVED,
    PROCESSING,
    ON_THE_WAY,
    DELIVERED,
    CANCELLED;

    public Set<OrderStatus> allowedNextStatuses() {
        return switch (this) {
            case ORDER_RECEIVED -> EnumSet.of(PROCESSING, CANCELLED);
            case PROCESSING -> EnumSet.of(ON_THE_WAY, CANCELLED);
            case ON_THE_WAY -> EnumSet.of(DELIVERED);
            case DELIVERED, CANCELLED -> EnumSet.noneOf(OrderStatus.class);
        };
    }

    public boolean canTransitionTo(OrderStatus target) {
        return target != null && allowedNextStatuses().contains(target);
    }

    public boolean isCancellableByCustomer() {
        return this == ORDER_RECEIVED || this == PROCESSING;
    }
}
