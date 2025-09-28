package com.example.message_service.service.impl;

import com.example.message_service.dto.response.ParticipantResponse;
import com.example.message_service.dto.response.ProfileResponse;
import com.example.message_service.dto.response.PublicProfileResponse;
import com.example.message_service.entity.AnonymousConversationDocument;
import com.example.message_service.entity.ConversationDocument;
import com.example.message_service.entity.UserPresence;
import com.example.message_service.enums.PresenceEventType;
import com.example.message_service.error.AuthErrorCode;
import com.example.message_service.error.InvalidErrorCode;
import com.example.message_service.error.NotExistedErrorCode;
import com.example.message_service.exception.AppException;
import com.example.message_service.kafka.producer.ProducerLog;
import com.example.message_service.repository.ICouchbaseAnonymousConversationRepository;
import com.example.message_service.repository.ICouchbaseConversationRepository;
import com.example.message_service.repository.IRedisPublicProfile;
import com.example.message_service.repository.IRedisUserPresenceRepository;
import com.example.message_service.service.interfaces.IAuthManagerService;
import com.example.message_service.service.interfaces.IConversationService;
import com.example.message_service.service.interfaces.IProfileService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class ConversationServiceImpl implements IConversationService {
    private static final long ONE_WEEK_MS = 7L * 24 * 60 * 60 * 1000;
    private final IAuthManagerService authManagerService;
    private final ICouchbaseConversationRepository conversationRepo;
    private final ICouchbaseAnonymousConversationRepository anonConversationRepo;
    private final ProducerLog producerLog;
    private final IRedisPublicProfile profileService;
    private final IRedisUserPresenceRepository redisUserPresenceRepository;
    public ConversationServiceImpl(IAuthManagerService authManagerService,
                                   ICouchbaseConversationRepository conversationRepo,
                                   ICouchbaseAnonymousConversationRepository anonConversationRepo,
                                   ProducerLog producerLog,
                                   IRedisPublicProfile  profileService,
                                   IRedisUserPresenceRepository redisUserPresenceRepository) {
        this.authManagerService = authManagerService;
        this.conversationRepo = conversationRepo;
        this.anonConversationRepo = anonConversationRepo;
        this.producerLog = producerLog;
        this.profileService = profileService;
        this.redisUserPresenceRepository = redisUserPresenceRepository;
    }

    @Override
    public ConversationDocument createConversation(ConversationDocument conversation,
                                                   String creatorUserId,
                                                   String accessToken) {
        try {
            List<ParticipantResponse> participants = conversation.getParticipants();

            if (participants == null || participants.size() < 2) {
                throw new AppException(AuthErrorCode.CONVERSATION_INVALID_PARTICIPANTS);
            }

            // Creator phải nằm trong danh sách participants
            boolean creatorExists = participants.stream()
                    .anyMatch(p -> p.getUserId().equals(creatorUserId));
            if (!creatorExists) {
                producerLog.sendLog("message-service", "WARN",
                        "[Conversation] Creator (userId=" + creatorUserId + ") not in participants list");
                throw new AppException(InvalidErrorCode.CREATOR_NOT_IN_PARTICIPANTS);
            }

            // Validate và enrich profile
            for (ParticipantResponse p : participants) {
                String uid = p.getUserId();

                // check user có tồn tại qua auth service
                boolean exists = authManagerService.checkExitsUser(uid, accessToken);
                if (!exists) {
                    producerLog.sendLog("message-service", "WARN",
                            "[Conversation] User not found: " + uid);
                    throw new AppException(NotExistedErrorCode.USER_NOT_FOUND);
                }

                // get public profile từ profile service
                PublicProfileResponse profile = profileService.getPublicProfileByUserId(uid);
                if (profile != null) {
                    p.setFullName(profile.getFullName());
                    p.setAvatarUrl(profile.getAvatarUrl());
                }
                UserPresence presence = redisUserPresenceRepository.findByUserId(uid);
                PresenceEventType status = presence != null ? presence.getStatus() : PresenceEventType.UNKNOWN;
                Long minutesOffline = null;

                if (status == PresenceEventType.OFFLINE && presence != null) {
                    long timeSinceLastActive = System.currentTimeMillis() - presence.getLastActive();
                    if (timeSinceLastActive > ONE_WEEK_MS) {
                        status = PresenceEventType.UNKNOWN;
                    } else {
                        minutesOffline = timeSinceLastActive / (60 * 1000); // phút offline
                    }
                }

                // set status cho participant
                p.setStatus(status);
            }

            // Sinh ID
            String prefix = participants.size() > 2 ? "group::" : "conv::";
            String id = prefix + UUID.randomUUID();
            conversation.setIdConversation(id);

            // Timestamps
            long now = Instant.now().toEpochMilli();
            conversation.setUpdatedAt(now);

            // Save
            ConversationDocument saved = conversationRepo.save(conversation);
            producerLog.sendLog("message-service", "DEBUG",
                    "[Conversation] Successfully created conversation with id: " + id);
            return saved;
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            producerLog.sendLog("message-service", "ERROR",
                    "[Conversation] Failed to create conversation: " + e.getMessage());
            throw new AppException(AuthErrorCode.CREATE_CONVERSATION_FAILED);
        }
    }


    @Override
    public AnonymousConversationDocument createAnonymousConversation(List<String> participants) {
        AnonymousConversationDocument doc = new AnonymousConversationDocument();
        doc.setIdConversation("anon::" + UUID.randomUUID());
        doc.setParticipants(participants);
        long now = Instant.now().toEpochMilli();
        doc.setCreatedAt(now);
        doc.setUpdatedAt(now);
        return anonConversationRepo.save(doc);
    }

    @Override
    public List<ConversationDocument> getAllConversationsOfUser(String userId, String accessToken) {
        try {
            // Xác thực/ủy quyền cơ bản
            if (!authManagerService.checkExitsUser(userId, accessToken)) {
                producerLog.sendLog("message-service", "WARN",
                        "[Conversation] User not found: " + userId);
                throw new AppException(NotExistedErrorCode.USER_NOT_FOUND);
            }

            List<ConversationDocument> conversations =
                    conversationRepo.findAllByParticipantsContains(userId);

            // Cập nhật realtime status cho tất cả participants
            for (ConversationDocument conv : conversations) {
                if (conv.getParticipants() != null) {
                    for (ParticipantResponse p : conv.getParticipants()) {
                        enrichParticipantStatus(p);
                    }
                }
            }

            producerLog.sendLog("message-service", "DEBUG",
                    "[Conversation] Found " + conversations.size() + " conversations for userId=" + userId);

            return conversations;
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            producerLog.sendLog("message-service", "ERROR",
                    "[Conversation] Failed to fetch conversations for userId=" + userId + " : " + e.getMessage());
            throw new AppException(AuthErrorCode.FETCH_CONVERSATION_FAILED);
        }
    }
    private void enrichParticipantStatus(ParticipantResponse p) {
        UserPresence presence = redisUserPresenceRepository.findByUserId(p.getUserId());
        PresenceEventType status = presence != null ? presence.getStatus() : PresenceEventType.UNKNOWN;

        if (status == PresenceEventType.OFFLINE && presence != null) {
            long timeSinceLastActive = System.currentTimeMillis() - presence.getLastActive();
            if (timeSinceLastActive > ONE_WEEK_MS) {
                status = PresenceEventType.UNKNOWN;
            } else {
                long minutesOffline = timeSinceLastActive / (60 * 1000);
                // bạn có thể set minutesOffline vào ParticipantResponse nếu cần hiển thị
            }
        }

        p.setStatus(status);
    }


}
