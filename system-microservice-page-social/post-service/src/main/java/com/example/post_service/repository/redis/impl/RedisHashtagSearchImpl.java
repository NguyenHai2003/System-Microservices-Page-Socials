package com.example.post_service.repository.redis.impl;

import com.example.post_service.dto.request.HashtagCountRequest;
import com.example.post_service.repository.redis.IRedisHashtagSearch;
import org.springframework.stereotype.Service;
import redis.clients.jedis.Jedis;
import redis.clients.jedis.JedisPool;
import redis.clients.jedis.resps.Tuple;

import java.util.*;

@Service
public class RedisHashtagSearchImpl implements IRedisHashtagSearch {

    private final JedisPool jedisPool;
    private static final String SORTED_SET_KEY = "hashtag:sorted";
    private static final String USAGE_KEY = "hashtag:usage";

    public RedisHashtagSearchImpl(JedisPool jedisPool) {
        this.jedisPool = jedisPool;
    }

    @Override
    public Set<String> suggestHashtags(String prefix) {
        if (prefix == null || prefix.isBlank()) return Collections.emptySet();
        prefix = prefix.toLowerCase();
        if (!prefix.startsWith("#")) {
            prefix = "#" + prefix;
        }
        try (Jedis jedis = jedisPool.getResource()) {
            List<String> results = jedis.zrangeByLex(SORTED_SET_KEY, "[" + prefix, "[" + prefix + "\uffff", 0, 10);
            return new LinkedHashSet<>(results);
        }
    }

    @Override
    public List<HashtagCountRequest> getTopTrendingHashtags() {
        try (Jedis jedis = jedisPool.getResource()) {
            List<Tuple> results = jedis.zrevrangeWithScores(USAGE_KEY, 0, 9);
            List<HashtagCountRequest> topHashtags = new ArrayList<>(results.size());
            for (Tuple tuple : results) {
                topHashtags.add(new HashtagCountRequest(tuple.getElement(), (long) tuple.getScore()));
            }
            return topHashtags;
        }
    }
}
