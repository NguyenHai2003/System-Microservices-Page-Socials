package com.example.post_service.service.impl;

import com.example.post_service.dto.response.PublicProfileResponse;
import com.example.post_service.entity.Comment;
import com.example.post_service.entity.Like;
import com.example.post_service.enums.PostEventType;
import com.example.post_service.enums.ReactionType;
import com.example.post_service.error.AuthErrorCode;
import com.example.post_service.error.InvalidErrorCode;
import com.example.post_service.error.NotExistedErrorCode;
import com.example.post_service.exception.AppException;
import com.example.post_service.kafka.producer.ProducerLog;
import com.example.post_service.kafka.producer.ProducerNotification;
import com.example.post_service.kafka.producer.ProducerPostEvent;
import com.example.post_service.repository.CommentRepository;
import com.example.post_service.repository.ReactionRepository;
import com.example.post_service.repository.redis.IRedisPublicProfile;
import com.example.post_service.service.interfaces.IReactionCommentService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReactionCommentServiceImpl implements IReactionCommentService {

    private final ReactionRepository reactionRepository;
    private final CommentRepository commentRepository;
    private final ProducerNotification producerNotification;
    private final ProducerPostEvent producerEvent;
    private final IRedisPublicProfile redisPublicProfile;
    private final ProducerLog producerLog;

    public ReactionCommentServiceImpl(ReactionRepository reactionRepository,
                                      CommentRepository commentRepository,
                                      ProducerNotification producerNotification,
                                      ProducerPostEvent producerEvent,
                                      IRedisPublicProfile redisPublicProfile,
                                      ProducerLog producerLog) {
        this.reactionRepository = reactionRepository;
        this.commentRepository = commentRepository;
        this.producerNotification = producerNotification;
        this.producerEvent = producerEvent;
        this.redisPublicProfile = redisPublicProfile;
        this.producerLog = producerLog;
    }

    @Override
    public void reactToComment(Long commentId, ReactionType type, String userId, HttpServletRequest request) {
        try {
            String token = request.getHeader(HttpHeaders.AUTHORIZATION);
            Comment comment = commentRepository.findById(commentId)
                    .orElseThrow(() -> new AppException(NotExistedErrorCode.COMMENT_NOT_EXITS));
            Optional<Like> existingReaction = reactionRepository.findByComment_CommentIdAndUserId(commentId, userId);
            if (existingReaction.isPresent()) {
                Like existing = existingReaction.get();
                if (existing.getType() == type) {
                    throw new AppException(InvalidErrorCode.YOU_LIKED_COMMENT);
                }
                existing.setType(type);
                reactionRepository.save(existing);
            } else {
                Like reaction = new Like();
                reaction.setComment(comment);
                reaction.setUserId(userId);
                reaction.setType(type);
                reactionRepository.save(reaction);
            }
            producerEvent.publishLikeEvent(commentId, userId, PostEventType.LIKE_COMMENT, request);
            producerNotification.sendNotification("NEW_LIKE_COMMENT", userId, comment.getUserId(), commentId, token);
        } catch (Exception e) {
            producerLog.sendLog(
                    "post-service",
                    "ERROR",
                    "[Reaction Comment] Failed to reaction to comment. Reason: " + e
            );
            throw new AppException(AuthErrorCode.FAILED_REACTION_COMMENT);
        }
    }

    @Override
    public void unreactToComment(Long commentId, ReactionType type, String userId, HttpServletRequest request) {
        try {
            String token = request.getHeader(HttpHeaders.AUTHORIZATION);
            Comment comment = commentRepository.findById(commentId)
                    .orElseThrow(() -> new AppException(NotExistedErrorCode.COMMENT_NOT_EXITS));
            Optional<Like> existingReaction = reactionRepository.findByComment_CommentIdAndUserId(commentId, userId);
            if (existingReaction.isPresent()) {
                Like existing = existingReaction.get();
                reactionRepository.delete(existing);
            }
            producerEvent.publishLikeEvent(commentId, userId, PostEventType.UNLIKE_COMMENT, request);
            producerNotification.sendNotification("UN_LIKE_COMMENT", userId, comment.getUserId(), commentId, token);
        } catch (Exception e) {
            producerLog.sendLog(
                    "post-service",
                    "ERROR",
                    "[Reaction Comment] Failed to delete reaction to comment. Reason: " + e
            );
        }
    }

    @Override
    public Map<String, Object> getReactionCommentDetails(Long commentId) {
        try {
            // Đếm số lượng theo từng loại reaction
            List<Object[]> countResult = reactionRepository.countReactionsCommentGroupByType(commentId);
            Map<String, Integer> countMap = new HashMap<>();
            // Khởi tạo tất cả các loại reaction với giá trị 0
            for (ReactionType type : EnumSet.allOf(ReactionType.class)) {
                countMap.put(type.name(), 0);
            }
            // Cập nhật lại số lượng theo dữ liệu thật
            for (Object[] row : countResult) {
                String type = row[0].toString();
                Long count = (Long) row[1];
                countMap.put(type, count.intValue());
            }
            // Lấy danh sách userId và type của họ (không lọc theo type)
            List<Object[]> userResult = reactionRepository.findUserIdsByComment(commentId);

            // Map dữ liệu người dùng và reaction type
            List<Map<String, String>> users = userResult.stream()
                    .map(row -> {
                        String userId = row[0].toString();
                        String reactionType = row[1].toString();
                        PublicProfileResponse profile = redisPublicProfile.getPublicProfileByUserId(userId);
                        Map<String, String> map = new HashMap<>();
                        map.put("fullName", profile.getFullName());
                        map.put("avatarUrl", profile.getAvatarUrl());
                        map.put("reactionType", reactionType);
                        return map;
                    })
                    .collect(Collectors.toList());
            // Kết quả trả về
            Map<String, Object> response = new HashMap<>();
            response.put("counts", countMap);  // Đếm số lượng theo từng loại
            response.put("users", users);      // Danh sách user + reactionType
            return response;
        } catch (Exception e) {
            producerLog.sendLog("post-service", "ERROR", "[Reaction] Failed to get reaction details. Reason: " + e);
            throw new AppException(AuthErrorCode.FAILED_COUNT_REACTION);
        }
    }
}
