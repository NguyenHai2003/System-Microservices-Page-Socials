package com.example.user_service.service.interfaces;

import com.couchbase.client.java.json.JsonObject;
import com.example.user_service.dto.response.PublicProfileDetailsResponse;

public interface IProfileDetailsMapperService {
    PublicProfileDetailsResponse mapToResponseForOwner(PublicProfileDetailsResponse profile, String userId);
    PublicProfileDetailsResponse mapJsonToProfileDetails(JsonObject row);
    PublicProfileDetailsResponse mapToResponse(PublicProfileDetailsResponse profile, String userId);
}
