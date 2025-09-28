package com.example.user_service.dto.response.profile_details;

import com.example.user_service.entity.PublicField;
import lombok.Data;

import java.util.List;

@Data
public class ContactResponse {
    private PublicField<String> email;
    private PublicField<String> website;
    private List<SocialLinkEntry> socialLinks;

    @Data
    public static class SocialLinkEntry {
        private String key;
        private PublicField<String> value;
    }
}
