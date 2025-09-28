package com.example.post_service.service.impl;

import com.example.post_service.dto.request.UserInteractionEventRequest;
import com.example.post_service.dto.response.PublicProfileResponse;
import com.example.post_service.entity.Like;
import com.example.post_service.entity.Post;
import com.example.post_service.entity.TypeContent;
import com.example.post_service.enums.ReactionType;
import com.example.post_service.error.AuthErrorCode;
import com.example.post_service.error.InvalidErrorCode;
import com.example.post_service.error.NotExistedErrorCode;
import com.example.post_service.exception.AppException;
import com.example.post_service.kafka.producer.ProducerLog;
import com.example.post_service.kafka.producer.ProducerNotification;
import com.example.post_service.kafka.producer.ProducerPostEvent;
import com.example.post_service.kafka.producer.ProducerUserPreference;
import com.example.post_service.repository.ReactionRepository;
import com.example.post_service.repository.PostRepository;
import com.example.post_service.repository.redis.IRedisPublicProfile;
import com.example.post_service.service.interfaces.IReactionService;
import com.example.post_service.enums.PostEventType;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReactionServiceImpl implements IReactionService {

    private final ReactionRepository reactionRepository;
    private final PostRepository postRepository;
    private final ProducerNotification producerNotification;
    private final ProducerPostEvent producerEvent;
    private final ProducerUserPreference producerUserPreference;
    private final IRedisPublicProfile redisPublicProfile;
    private final ProducerLog producerLog;

    public ReactionServiceImpl(ReactionRepository reactionRepository,
                               PostRepository postRepository,
                               ProducerNotification producerNotification,
                               ProducerPostEvent producerEvent,
                               ProducerUserPreference producerUserPreference,
                               IRedisPublicProfile redisPublicProfile,
                               ProducerLog producerLog) {
        this.reactionRepository = reactionRepository;
        this.postRepository = postRepository;
        this.producerNotification = producerNotification;
        this.producerEvent = producerEvent;
        this.producerUserPreference = producerUserPreference;
        this.redisPublicProfile = redisPublicProfile;
        this.producerLog = producerLog;
    }

    @Override
    @Transactional
    public void reactToPost(Long postId, ReactionType type, String userId, HttpServletRequest request) {
        try {
            String token = request.getHeader(HttpHeaders.AUTHORIZATION);
            Post post = postRepository.findById(postId)
                    .orElseThrow(() -> new AppException(NotExistedErrorCode.POST_NOT_EXITS));
            Optional<Like> existingReaction = reactionRepository.findByPost_PostIdAndUserId(postId, userId);
            if (existingReaction.isPresent()) {
                Like existing = existingReaction.get();
                if (existing.getType() == type) {
                    throw new AppException(InvalidErrorCode.YOU_LIKED_POST);
                }
                existing.setType(type);
                reactionRepository.save(existing);
            } else {
                Like reaction = new Like();
                reaction.setPost(post);
                reaction.setUserId(userId);
                reaction.setType(type);
                reactionRepository.save(reaction);
            }

            // Lưu sự kiện post
            producerEvent.publishLikeEvent(postId, userId, PostEventType.POST_LIKED, request);

            // Pub sự kiện xử lý điểm tương tác
            ArrayList<Long> typeIds = post.getTypeContent().stream()
                    .map(TypeContent::getTypeId)
                    .collect(Collectors.toCollection(ArrayList::new));

            UserInteractionEventRequest reactionRequest = new UserInteractionEventRequest();
            reactionRequest.setUserId(userId);
            reactionRequest.setEventType("LIKE");
            reactionRequest.setTypeIds(typeIds);
            reactionRequest.setTimestamp(System.currentTimeMillis());

            producerUserPreference.publisherUserPreferenceEvent(reactionRequest);
            System.out.println("[DEBUG] Sending user interaction event: " + reactionRequest);

            //Pub sự kiện thông báo
            producerNotification.sendNotification("NEW_LIKE", userId, post.getUserId(), postId, token);
        } catch (Exception e) {
            producerLog.sendLog(
                    "post-service",
                    "ERROR",
                    "[Reaction] Failed to reaction to post. Reason: " + e
            );
        }
    }

    @Override
    @Transactional
    public void unreactToPost(Long postId, ReactionType type, String userId, HttpServletRequest request) {
        try {
            String token = request.getHeader(HttpHeaders.AUTHORIZATION);
            Post post = postRepository.findById(postId)
                    .orElseThrow(() -> new AppException(NotExistedErrorCode.POST_NOT_EXITS));
            Optional<Like> existingReaction = reactionRepository.findByPost_PostIdAndUserId(postId, userId);
            if (existingReaction.isPresent()) {
                Like existing = existingReaction.get();
                reactionRepository.delete(existing);
            }
            producerEvent.publishLikeEvent(postId, userId, PostEventType.POST_UNLIKED, request);
            producerNotification.sendNotification("UN_LIKE", userId, post.getUserId(), postId, token);
        } catch (Exception e) {
            producerLog.sendLog(
                    "post-service",
                    "ERROR",
                    "[Reaction] Failed to delete reaction to post. Reason: " + e
            );
        }
    }

    @Override
    public long countReactionsByPostId(Long postId) {
        return reactionRepository.countByPost_PostId(postId);
    }

    @Override
    public Map<Long, Long> countReactionsByPostIds(List<Long> postIds) {
        Map<Long, Long> result = new HashMap<>();
        List<Object[]> rows = reactionRepository.countByPostIds(postIds);
        for (Object[] row : rows) {
            Long postId = ((Number) row[0]).longValue();
            Long count = ((Number) row[1]).longValue();
            result.put(postId, count);
        }
        return result;
    }


    @Override
    public Map<Long, Map<String, Object>> getReactionsForPosts(List<Long> ids) {
        Map<Long, Map<String, Object>> result = new HashMap<>();
        List<Object[]> rows = reactionRepository.getReactionUsersByPosts(ids.toArray(new Long[0]));
        for (Long postId : ids) {
            Map<String, Integer> counts = new HashMap<>();
            for (ReactionType type : EnumSet.allOf(ReactionType.class)) {
                counts.put(type.name(), 0);
            }
            result.put(postId, new HashMap<>());
            result.get(postId).put("counts", counts);
            result.get(postId).put("users", new ArrayList<Map<String, Object>>());
        }
        for (Object[] row : rows) {
            Long postId = ((Number) row[0]).longValue();
            String userId = (String) row[1];
            String type = row[2].toString();
            Map<String, Integer> counts = (Map<String, Integer>) result.get(postId).get("counts");
            counts.put(type, counts.get(type) + 1);
            List<Map<String, Object>> users = (List<Map<String, Object>>) result.get(postId).get("users");
            Map<String, Object> userReaction = new HashMap<>();
            userReaction.put("userId", userId);
            userReaction.put("reactionType", type);
            PublicProfileResponse profile = redisPublicProfile.getPublicProfileByUserId(userId);
            if (profile != null) {
                userReaction.put("fullName", profile.getFullName());
                userReaction.put("avatarUrl", profile.getAvatarUrl());
            }
            users.add(userReaction);
        }
        return result;
    }
}