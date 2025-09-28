package com.example.message_service.repository;


import com.example.message_service.dto.response.PublicProfileResponse;

public interface IRedisPublicProfile {
    PublicProfileResponse getPublicProfileByUserId(String userId);
}
