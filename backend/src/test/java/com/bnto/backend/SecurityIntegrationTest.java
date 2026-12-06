package com.bnto.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.mock;

import org.springframework.test.context.bean.override.mockito.MockitoBean;

import com.bnto.backend.model.Account;
import com.bnto.backend.repository.AccountRepository;

import java.math.BigDecimal;
import java.util.List;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

@SpringBootTest
@AutoConfigureMockMvc
class SecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JwtEncoder jwtEncoder;
    @MockitoBean
    private AccountRepository accountRepository;

    private String generateToken(Long userId) {
        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer("bnto-backend")
            .subject(userId.toString())
            .issuedAt(now)
            .expiresAt(now.plus(1, ChronoUnit.HOURS))
            .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();

        return jwtEncoder.encode(
            JwtEncoderParameters.from(header, claims)
        ).getTokenValue();
    }

    @Test
    void accountsEndpointRejectsUnauthenticatedRequests() throws Exception {
        mockMvc.perform(get("/api/accounts"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void accountsEndpointRejectsInvalidJwt() throws Exception {
        mockMvc.perform(
                get("/api/accounts")
                    .header("Authorization", "Bearer invalid-token")
            )
            .andExpect(status().isUnauthorized());
    }

    @Test
    void accountsEndpointReturnsUserAccounts() throws Exception {
        Account account = mock(Account.class);

        when(account.getId()).thenReturn(1L);
        when(account.getName()).thenReturn("Checking");
        when(account.getBalance()).thenReturn(new BigDecimal("1500.00"));

        when(accountRepository.findByUserId(100L))
            .thenReturn(List.of(account));

        String token = generateToken(100L);

        mockMvc.perform(
                get("/api/accounts")
                    .header("Authorization", "Bearer " + token)
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].id").value(1))
            .andExpect(jsonPath("$[0].name").value("Checking"))
            .andExpect(jsonPath("$[0].balance").value(1500.00))
            .andExpect(jsonPath("$[0].lastFour").value("----"))
            .andExpect(jsonPath("$[0].user").doesNotExist())
            .andExpect(jsonPath("$[0].transactions").doesNotExist());
    }

    @Test
    void accountsEndpointDoesNotReturnOtherUsersAccounts() throws Exception {
        Account account = mock(Account.class);

        when(account.getId()).thenReturn(1L);
        when(account.getName()).thenReturn("Checking");
        when(account.getBalance()).thenReturn(new BigDecimal("1500.00"));

        when(accountRepository.findByUserId(100L))
            .thenReturn(List.of(account));

        when(accountRepository.findByUserId(200L))
            .thenReturn(List.of());

        String token = generateToken(200L);

        mockMvc.perform(
                get("/api/accounts")
                    .header("Authorization", "Bearer " + token)
                    .param("userId", "100")
            )
            .andExpect(status().isOk())
            .andExpect(content().json("[]"));
    }

    @Test
    void budgetEndpointRejectsUnauthenticatedRequests() throws Exception {
        mockMvc.perform(post("/api/budget/generate"))
            .andExpect(status().isUnauthorized());
    }
    @Test
    void budgetEndpointAcceptsValidJwt() throws Exception {

    Instant now = Instant.now();

    JwtClaimsSet claims = JwtClaimsSet.builder()
        .issuer("bnto-backend")
        .subject("999999")
        .issuedAt(now)
        .expiresAt(now.plus(1, ChronoUnit.HOURS))
        .build();

    JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();

    String token = jwtEncoder.encode(
        JwtEncoderParameters.from(header, claims)
    ).getTokenValue();

    mockMvc.perform(
            post("/api/budget/generate")
                .header("Authorization", "Bearer " + token)
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.periodDays").value(30))
        .andExpect(jsonPath("$.totalIncome").value(0))
        .andExpect(jsonPath("$.totalExpenses").value(0))
        .andExpect(jsonPath("$.remainingIncome").value(0))
        .andExpect(jsonPath("$.recommendations")
                .value("No accounts were found for this user."));    }
    @Test
    void budgetEndpointRejectsInvalidJwt() throws Exception {
        mockMvc.perform(
                post("/api/budget/generate")
                    .header("Authorization", "Bearer invalid-token")
            )
            .andExpect(status().isUnauthorized());
    }
}