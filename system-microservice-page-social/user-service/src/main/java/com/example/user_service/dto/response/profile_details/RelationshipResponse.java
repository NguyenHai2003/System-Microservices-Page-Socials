package com.example.user_service.dto.response.profile_details;

import com.example.user_service.enums.RelationshipStatus;
import lombok.Data;

import java.util.Date;

@Data
public class RelationshipResponse {
    private RelationshipStatus status;
    private String partnerName;
    private String startDate;
    private Boolean isPublic;
}
