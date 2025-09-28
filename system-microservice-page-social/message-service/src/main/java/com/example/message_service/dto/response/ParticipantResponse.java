package com.example.message_service.dto.response;

import com.example.message_service.enums.PresenceEventType;
import lombok.Data;

@Data
public class ParticipantResponse {
    private String userId;
    private String fullName;
    private String avatarUrl;
    private PresenceEventType status;
}
