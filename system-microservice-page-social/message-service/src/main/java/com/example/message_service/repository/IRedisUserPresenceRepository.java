package com.example.message_service.repository;


import com.example.message_service.entity.UserPresence;

public interface IRedisUserPresenceRepository {
    UserPresence findByUserId(String userId);
}
