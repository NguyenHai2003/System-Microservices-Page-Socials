package com.example.user_service.service.impl;

import com.couchbase.client.java.json.JsonObject;
import com.example.user_service.dto.response.ProfileResponse;
import com.example.user_service.dto.response.PublicProfileDetailsResponse;
import com.example.user_service.dto.response.profile_details.*;
import com.example.user_service.entity.PublicField;
import com.example.user_service.enums.RelationshipStatus;
import com.example.user_service.error.AuthErrorCode;
import com.example.user_service.exception.AppException;
import com.example.user_service.kafka.producer.ProducerLog;
import com.example.user_service.repository.ICouchbaseProfileRepository;
import com.example.user_service.repository.impl.RedisProfileManagerRepository;
import com.example.user_service.service.interfaces.IFriendService;
import com.example.user_service.service.interfaces.IProfileDetailsMapperService;
import com.example.user_service.service.interfaces.IProfileService;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.time.Instant;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProfileDetailsMapperServiceImpl implements IProfileDetailsMapperService {
    private final ProducerLog logProducer;
    private final ICouchbaseProfileRepository IProfileManager;
    private final IFriendService friendService;

    public ProfileDetailsMapperServiceImpl(ProducerLog logProducer,
                                           ICouchbaseProfileRepository IProfileManager,
                                           IFriendService friendService) {
        this.logProducer = logProducer;
        this.IProfileManager = IProfileManager;
        this.friendService = friendService;
    }

    @Override
    public PublicProfileDetailsResponse mapToResponseForOwner(PublicProfileDetailsResponse profile, String userId) {
        try {
            PublicProfileDetailsResponse response = new PublicProfileDetailsResponse();
            response.setProfileDetailsId(profile.getProfileDetailsId());
            response.setUserId(profile.getUserId());
            //Lấy profile
            ProfileResponse origin = IProfileManager.getProfile(profile.getUserId());
            ProfileResponse profileResponse = new ProfileResponse();
            if (origin != null) {
                profileResponse.setFullName(
                        (origin.getFullName() != null && !origin.getFullName().isEmpty()) ? origin.getFullName() : null
                );
                profileResponse.setDateOfBirth(origin.getDateOfBirth());
                profileResponse.setAddress(
                        (origin.getAddress() != null && !origin.getAddress().isEmpty()) ? origin.getAddress() : null
                );
                profileResponse.setPhone(
                        (origin.getPhone() != null && !origin.getPhone().isEmpty()) ? origin.getPhone() : null
                );
                profileResponse.setAvatarUrl(
                        (origin.getAvatarUrl() != null && !origin.getAvatarUrl().isEmpty()) ? origin.getAvatarUrl() : null
                );
                profileResponse.setGender(origin.getGender());
            }
            response.setProfile(profileResponse);

            response.setEducation(
                    Optional.ofNullable(profile.getEducation()).orElse(Collections.emptyList())
            );
            response.setWork(
                    Optional.ofNullable(profile.getWork()).orElse(Collections.emptyList())
            );
            response.setFamilyMembers(
                    Optional.ofNullable(profile.getFamilyMembers()).orElse(Collections.emptyList())
            );
            if (!profile.getUserId().equals(userId)) {
                response.setFriend(friendService.isFriend(profile.getUserId(), userId));
            }
            response.setContact(profile.getContact());
            response.setRelationship(profile.getRelationship());
            response.setDetail(profile.getDetail());
            response.setCreatedAt(profile.getCreatedAt());
            response.setUpdatedAt(profile.getUpdatedAt());

            logProducer.sendLog(
                    "user-service",
                    "DEBUG",
                    "[ProfileDetailMapper] Successfully mapped full ProfileDetailsResponse for owner userId: " + profile.getUserId()
            );
            return response;

        } catch (Exception e) {
            logProducer.sendLog(
                    "user-service",
                    "ERROR",
                    "[ProfileDetailMapper] Failed to map full ProfileDetailsResponse for owner userId: " + profile.getUserId()
                            + ". Reason: " + e.getMessage()
            );
            throw new AppException(AuthErrorCode.FAILED_MAP_PROFILE_DETAIL);
        }
    }

    @Override
    public PublicProfileDetailsResponse mapToResponse(PublicProfileDetailsResponse profile, String userId) {
        try {
            PublicProfileDetailsResponse response = new PublicProfileDetailsResponse();
            response.setProfileDetailsId(profile.getProfileDetailsId());
            response.setUserId(profile.getUserId());
            ProfileResponse origin = IProfileManager.getProfile(profile.getUserId());
            ProfileResponse profileResponse = new ProfileResponse();
            if (origin != null) {
                profileResponse.setFullName(
                        (origin.getFullName() != null && !origin.getFullName().isEmpty()) ? origin.getFullName() : null
                );
                profileResponse.setDateOfBirth(origin.getDateOfBirth());
                profileResponse.setAddress(
                        (origin.getAddress() != null && !origin.getAddress().isEmpty()) ? origin.getAddress() : null
                );
                profileResponse.setPhone(
                        (origin.getPhone() != null && !origin.getPhone().isEmpty()) ? origin.getPhone() : null
                );
                profileResponse.setAvatarUrl(
                        (origin.getAvatarUrl() != null && !origin.getAvatarUrl().isEmpty()) ? origin.getAvatarUrl() : null
                );
                profileResponse.setGender(origin.getGender());
            }
            response.setProfile(profileResponse);
            response.setFriend(friendService.isFriendSafe(userId, profile.getUserId()));
            response.setEducation(
                    Optional.ofNullable(profile.getEducation())
                            .orElse(Collections.emptyList())
                            .stream()
                            .filter(EducationResponse::getIsPublic)
                            .collect(Collectors.toList())
            );
            response.setWork(
                    Optional.ofNullable(profile.getWork())
                            .orElse(Collections.emptyList())
                            .stream()
                            .filter(WorkResponse::getIsPublic)
                            .collect(Collectors.toList())
            );
            ContactResponse contact = profile.getContact();
            if (contact != null) {
                ContactResponse filteredContact = new ContactResponse();
                filteredContact.setEmail(filterPublicField(contact.getEmail()));
                filteredContact.setWebsite(filterPublicField(contact.getWebsite()));

                if (contact.getSocialLinks() != null) {
                    List<ContactResponse.SocialLinkEntry> publicLinks = contact.getSocialLinks().stream()
                            .filter(entry -> entry.getValue() != null && Boolean.TRUE.equals(entry.getValue().getIsPublic()))
                            .map(entry -> {
                                ContactResponse.SocialLinkEntry resp = new ContactResponse.SocialLinkEntry();
                                resp.setKey(entry.getKey());
                                resp.setValue(entry.getValue());
                                return resp;
                            })
                            .collect(Collectors.toList());
                    filteredContact.setSocialLinks(publicLinks);
                }

                response.setContact(filteredContact);
            }
            RelationshipResponse relationship = profile.getRelationship();
            if (relationship != null && Boolean.TRUE.equals(relationship.getIsPublic())) {
                response.setRelationship(relationship);
            } else {
                response.setRelationship(null);
            }
            response.setFamilyMembers(
                    Optional.ofNullable(profile.getFamilyMembers())
                            .orElse(Collections.emptyList())
                            .stream()
                            .filter(FamilyMemberResponse::getIsPublic)
                            .collect(Collectors.toList())
            );
            DetailResponse detail = profile.getDetail();
            if (detail != null) {
                DetailResponse filteredDetail = new DetailResponse();
                filteredDetail.setQuote(filterPublicField(detail.getQuote()));
                filteredDetail.setNickname(filterPublicField(detail.getNickname()));
                filteredDetail.setBloodType(filterPublicField(detail.getBloodType()));
                filteredDetail.setReligion(filterPublicField(detail.getReligion()));

                if (detail.getLanguages() != null) {
                    List<PublicField<String>> langs = detail.getLanguages().stream()
                            .filter(f -> f != null && Boolean.TRUE.equals(f.getIsPublic()))
                            .collect(Collectors.toList());
                    filteredDetail.setLanguages(langs);
                }

                response.setDetail(filteredDetail);
            }

            response.setCreatedAt(profile.getCreatedAt());
            response.setUpdatedAt(profile.getUpdatedAt());
            logProducer.sendLog(
                    "user-service",
                    "DEBUG",
                    "[ProfileDetailMapper] Successfully mapped PublicProfileDetailsResponse for userId: " + profile.getUserId()
            );
            return response;
        }catch (Exception e){
            logProducer.sendLog(
                    "user-service",
                    "ERROR",
                    "[ProfileDetailMapper] Failed mapped PublicProfileDetailsResponse for userId: " + profile.getUserId() + ". Reason: " + e.getMessage()
            );
            throw new AppException(AuthErrorCode.FAILED_MAP_PROFILE_DETAIL);
        }
    }

    @Override
    public PublicProfileDetailsResponse mapJsonToProfileDetails(JsonObject row) {
        logProducer.sendLog(
                "user-service",
                "DEBUG",
                "[ProfileDetailMapper] Starting mapping JSON to PublicProfileDetailsResponse for profileDetailsId: " +
                        row.getString("profileDetailsId") + ", JSON: " + row.toString()
        );
        try {
            PublicProfileDetailsResponse response = new PublicProfileDetailsResponse();
            logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping profileDetailsId and userId");
            response.setProfileDetailsId(row.getString("profileDetailsId"));
            response.setUserId(row.getString("userId"));

            // Xử lý createdAt và updatedAt
            logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping createdAt and updatedAt");
            response.setCreatedAt(formatDate(parseTimestamp(row.get("createdAt"), "createdAt")));
            response.setUpdatedAt(formatDate(parseTimestamp(row.get("updatedAt"), "updatedAt")));

            // Education
            if (row.containsKey("education")) {
                logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping education");
                List<EducationResponse> educationList = new ArrayList<>();
                for (JsonObject e : row.getArray("education").toList().stream()
                        .map(o -> JsonObject.from((Map<String, Object>) o)).toList()) {
                    EducationResponse edu = new EducationResponse();
                    edu.setSchoolName(e.getString("schoolName"));
                    edu.setMajor(e.getString("major"));
                    edu.setStartYear(e.getInt("startYear"));
                    edu.setEndYear(e.getInt("endYear"));
                    edu.setGraduate(e.getBoolean("graduate"));
                    edu.setDescription(e.getString("description"));
                    edu.setIsPublic(e.getBoolean("isPublic"));
                    educationList.add(edu);
                }
                response.setEducation(educationList);
            }

            // Work
            if (row.containsKey("work")) {
                logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping work");
                List<WorkResponse> workList = new ArrayList<>();
                for (JsonObject w : row.getArray("work").toList().stream()
                        .map(o -> JsonObject.from((Map<String, Object>) o)).toList()) {
                    WorkResponse work = new WorkResponse();
                    work.setCompany(w.getString("company"));
                    work.setPosition(w.getString("position"));
                    work.setStartDate(formatDate(parseTimestamp(w.get("startDate"), "work.startDate")));
                    work.setEndDate(formatDate(parseTimestamp(w.get("endDate"), "work.endDate")));
                    work.setDescription(w.getString("description"));
                    work.setIsPublic(w.getBoolean("isPublic"));
                    workList.add(work);
                }
                response.setWork(workList);
            }

            // Contact
            if (row.containsKey("contact")) {
                logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping contact");
                JsonObject c = row.getObject("contact");
                ContactResponse contact = new ContactResponse();
                contact.setEmail(parsePublicField(c.getObject("email")));
                contact.setWebsite(parsePublicField(c.getObject("website")));
                if (c.containsKey("socialLinks")) {
                    JsonObject links = c.getObject("socialLinks");
                    List<ContactResponse.SocialLinkEntry> socialLinks = new ArrayList<>();
                    for (String key : links.getNames()) {
                        ContactResponse.SocialLinkEntry entry = new ContactResponse.SocialLinkEntry();
                        entry.setKey(key);
                        entry.setValue(parsePublicField(links.getObject(key)));
                        socialLinks.add(entry);
                    }
                    contact.setSocialLinks(socialLinks);
                }

                response.setContact(contact);
            }

            // Relationship
            if (row.containsKey("relationship")) {
                logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping relationship");
                JsonObject r = row.getObject("relationship");
                RelationshipResponse rel = new RelationshipResponse();
                rel.setStatus(RelationshipStatus.valueOf(r.getString("status")));
                rel.setPartnerName(r.getString("partnerName"));
                rel.setStartDate(formatDate(parseTimestamp(r.get("startDate"), "relationship.startDate")));
                rel.setIsPublic(r.getBoolean("isPublic"));
                response.setRelationship(rel);
            }

            // Detail
            if (row.containsKey("detail")) {
                logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping detail");
                JsonObject d = row.getObject("detail");
                DetailResponse detail = new DetailResponse();
                detail.setQuote(parsePublicField(d.getObject("quote")));
                detail.setNickname(parsePublicField(d.getObject("nickname")));
                detail.setBloodType(parsePublicField(d.getObject("bloodType")));
                detail.setReligion(parsePublicField(d.getObject("religion")));
                if (d.containsKey("languages")) {
                    List<PublicField<String>> langs = new ArrayList<>();
                    for (Object l : d.getArray("languages").toList()) {
                        langs.add(parsePublicField(JsonObject.from((Map<String, Object>) l)));
                    }
                    detail.setLanguages(langs);
                }
                response.setDetail(detail);
            }

            // Family Members
            if (row.containsKey("familyMembers")) {
                logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping familyMembers");
                List<FamilyMemberResponse> list = new ArrayList<>();
                for (JsonObject f : row.getArray("familyMembers").toList().stream()
                        .map(o -> JsonObject.from((Map<String, Object>) o)).toList()) {
                    FamilyMemberResponse fam = new FamilyMemberResponse();
                    fam.setUserId(f.getString("userId"));
                    fam.setRelationship(f.getString("relationship"));
                    fam.setIsPublic(f.getBoolean("isPublic"));
                    list.add(fam);
                }
                response.setFamilyMembers(list);
            }

            if (row.containsKey("profile")) {
                logProducer.sendLog("user-service", "DEBUG", "[ProfileDetailMapper] Mapping profile");
                JsonObject p = row.getObject("profile");
                ProfileResponse profileResponse = new ProfileResponse();
                profileResponse.setFullName(p.getString("fullName"));
                Long dateOfBirthMillis = p.getLong("dateOfBirth");
                profileResponse.setDateOfBirth(dateOfBirthMillis != null ?
                        Instant.ofEpochMilli(dateOfBirthMillis).atZone(ZoneId.of("UTC")).toLocalDate() : null);
                profileResponse.setAddress(p.getString("address"));
                profileResponse.setPhone(p.getString("phone"));
                profileResponse.setAvatarUrl(p.getString("avatarUrl"));
                profileResponse.setGender(p.getBoolean("gender"));
                response.setProfile(profileResponse);
            }

            logProducer.sendLog(
                    "user-service",
                    "DEBUG",
                    "[ProfileDetailMapper] Successfully mapped PublicProfileDetailsResponse for profileDetailsId: " +
                            row.getString("profileDetailsId")
            );
            return response;
        } catch (Exception e) {
            logProducer.sendLog(
                    "user-service",
                    "ERROR",
                    "[ProfileDetailMapper] Failed to map JSON to PublicProfileDetailResponse for profileDetailsId: " +
                            row.getString("profileDetailsId") + ". JSON: " + row.toString() +
                            ", Reason: " + e.getClass().getName() + ": " + e.getMessage()
            );
            throw new AppException(AuthErrorCode.FAILED_MAP_PROFILE_DETAIL);
        }
    }

    private static final String[] DATE_PATTERNS = {
            "yyyy-MM-dd",
            "dd/MM/yyyy"
    };

    private Date parseTimestamp(Object value, String fieldName) {
        if (value == null) return null;

        if (value instanceof Long) {
            return new Date((Long) value);
        } else if (value instanceof String) {
            String strVal = (String) value;
            for (String pattern : DATE_PATTERNS) {
                try {
                    return new SimpleDateFormat(pattern).parse(strVal);
                } catch (ParseException ignored) {}
            }
            throw new AppException(AuthErrorCode.FAILED_MAP_PROFILE_DETAIL);
        }
        throw new AppException(AuthErrorCode.FAILED_MAP_PROFILE_DETAIL);
    }


    private String formatDate(Date date) {
        if (date == null) return null;
        return new SimpleDateFormat("dd/MM/yyyy").format(date);
    }

    private <T> PublicField<T> parsePublicField(JsonObject json) {
        if (json == null) return null;

        PublicField<T> field = new PublicField<>();
        field.setIsPublic(json.getBoolean("isPublic"));
        try {
            field.setValue((T) json.get("value"));
        } catch (ClassCastException ex) {
            logProducer.sendLog(
                    "user-service",
                    "ERROR",
                    "[ProfileDetailMapper] Failed to parse PublicField<T>. Value: " + json.get("value") + ", Reason: " + ex.getMessage());
            throw new AppException(AuthErrorCode.FAILED_MAP_PROFILE_DETAIL);
        }
        return field;
    }

    private <T> PublicField<T> filterPublicField(PublicField<T> field) {
        if (field == null || Boolean.FALSE.equals(field.getIsPublic())) {
            return null;
        }
        return field;
    }
}
