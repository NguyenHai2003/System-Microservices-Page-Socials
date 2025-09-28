package com.example.post_service.service.interfaces;

import com.example.post_service.dto.response.ProfileResponse;
import com.example.post_service.dto.response.PublicProfileResponse;

public interface IProfileService {
    ProfileResponse getProfile(String token);
    PublicProfileResponse getPublicProfileByUserId(String userId);
}