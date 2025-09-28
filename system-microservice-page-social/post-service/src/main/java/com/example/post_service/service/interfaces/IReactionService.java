package com.example.post_service.service.interfaces;

import com.example.post_service.enums.ReactionType;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;
import java.util.Map;

public interface IReactionService {
    void reactToPost(Long postId, ReactionType type, String userId, HttpServletRequest request);
    void unreactToPost(Long postId, ReactionType type, String userId, HttpServletRequest request);
    long countReactionsByPostId(Long postId);
    Map<Long, Long> countReactionsByPostIds(List<Long> postIds);
    Map<Long, Map<String, Object>> getReactionsForPosts(List<Long> ids);
}