package com.bnto.backend.dto;

import java.math.BigDecimal;

public record AccountResponse(
        Long id,
        String name,
        BigDecimal balance,
        String lastFour
) {
}