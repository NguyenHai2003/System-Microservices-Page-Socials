package com.example.message_service.service.impl;

import com.example.message_service.dto.response.ApiResponse;
import com.example.message_service.kafka.producer.ProducerLog;
import com.example.message_service.service.interfaces.IAuthManagerService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Locale;

@Service
public class AuthManagerServiceImpl implements IAuthManagerService {
    private final WebClient.Builder webClientBuilder;
    private final ProducerLog producerLog;

    public AuthManagerServiceImpl(WebClient.Builder webClientBuilder, ProducerLog producerLog) {
        this.producerLog = producerLog;
        this.webClientBuilder = webClientBuilder;
    }

    @Override
    public boolean checkExitsUser(String userId, String accessToken) {
        try {
            System.out.println("userId " + userId + " accessToken " + accessToken );
            String authz = normalizeBearer(accessToken);
            System.out.println("authz " + authz );
            WebClient webClient = webClientBuilder.build();
            Mono<ApiResponse<Boolean>> responseMono = webClient.get()
                    .uri("http://identity-service/identity/check-user?userId=" + userId)
                    .header(HttpHeaders.AUTHORIZATION, authz)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<Boolean>>() {});
            ApiResponse<Boolean> response = responseMono.block();
            System.out.println("Dữ liệu: " + response);
            return response != null && Boolean.TRUE.equals(response.getResult());
        } catch (Exception e) {
            producerLog.sendLog(
                    "message-service",
                    "ERROR",
                    "[AuthManagerService] Lỗi khi kiểm tra tồn tại userId: " + userId + ". Chi tiết: " + e.getMessage());
            return false;
        }
    }
    private static String normalizeBearer(String raw) {
        if (raw == null || raw.isBlank()) throw new IllegalArgumentException("accessToken is empty");
        String t = raw.trim();
        if (t.toLowerCase(Locale.ROOT).startsWith("bearer")) {
            // cắt 'Bearer' + normalize khoảng trắng
            String rest = t.substring(6).trim();
            if (rest.isEmpty()) throw new IllegalArgumentException("accessToken missing after Bearer");
            return "Bearer " + rest;
        }
        return "Bearer " + t;
    }

}
