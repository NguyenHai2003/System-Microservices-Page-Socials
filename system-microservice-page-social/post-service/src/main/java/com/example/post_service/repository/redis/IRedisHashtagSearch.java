package com.example.post_service.repository.redis;

import com.example.post_service.dto.request.HashtagCountRequest;

import java.util.List;
import java.util.Set;

public interface IRedisHashtagSearch {
    Set<String> suggestHashtags(String prefix);
    List<HashtagCountRequest> getTopTrendingHashtags();
}
