package com.example.post_service.service.impl;

import com.example.post_service.dto.response.PostResponse;
import com.example.post_service.kafka.producer.ProducerLog;
import com.example.post_service.service.interfaces.INewsfeedService;
import com.example.post_service.service.interfaces.IPostNewFeedMapperService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.redis.core.Cursor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;

@Service
public class NewsfeedServiceImpl implements INewsfeedService {

    private final JdbcTemplate jdbcTemplate;
    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;
    private final IPostNewFeedMapperService postNewFeedMapperService;
    private final ProducerLog logProducer;

    // Dùng thread pool để chạy làm mới cache bất đồng bộ
    private final ExecutorService executorService = Executors.newFixedThreadPool(4);

    // Thời gian cache (TTL cứng) 30s
    private static final long HARD_TTL_MS = 30_000L;
    // Thời gian cache mềm (vẫn trả cache nhưng làm mới nền) 15s
    private static final long SOFT_TTL_MS = 15_000L;

    public NewsfeedServiceImpl(JdbcTemplate jdbcTemplate,
                               RedisTemplate<String, String> redisTemplate,
                               ObjectMapper objectMapper,
                               IPostNewFeedMapperService postNewFeedMapperService,
                               ProducerLog logProducer) {
        this.jdbcTemplate = jdbcTemplate;
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
        this.postNewFeedMapperService = postNewFeedMapperService;
        this.logProducer = logProducer;
    }

    // Lớp wrapper cache lưu kèm thời điểm cập nhật
    private static class CachedFeed {
        public List<PostResponse> posts;
        public long updateTime; // epoch millis
    }

    @Override
    public List<PostResponse> getNewsfeed(String userId, List<String> friendIds, int limit, int offset) {
        String cacheKey = "newsfeed:combined:" + userId + ":" + limit + ":" + offset;
        CachedFeed cachedFeed = getCachedFeed(cacheKey);
        long now = System.currentTimeMillis();

        if (cachedFeed != null) {
            long age = now - cachedFeed.updateTime;
            if (age < HARD_TTL_MS) {
                // Cache còn hạn cứng, trả luôn dữ liệu
                if (age > SOFT_TTL_MS) {
                    // Cache sắp hết hạn mềm, refresh nền
                    refreshCacheAsync(cacheKey, userId, friendIds, limit, offset);
                }
                return cachedFeed.posts;
            }
            // Cache quá hạn cứng, sẽ load đồng bộ bên dưới
        }

        // Cache không có hoặc hết hạn cứng, load mới đồng bộ
        return loadAndCache(cacheKey, userId, friendIds, limit, offset);
    }

    // Lấy cache và parse JSON thành CachedFeed
    private CachedFeed getCachedFeed(String cacheKey) {
        String json = redisTemplate.opsForValue().get(cacheKey);
        if (json == null) return null;
        try {
            return objectMapper.readValue(json, CachedFeed.class);
        } catch (JsonProcessingException e) {
            logProducer.sendLog("post-service", "ERROR", "Failed to parse cached feed JSON: " + e);
            return null;
        }
    }

    // Làm mới cache bất đồng bộ
    private void refreshCacheAsync(String cacheKey, String userId, List<String> friendIds, int limit, int offset) {
        executorService.submit(() -> {
            try {
                loadAndCache(cacheKey, userId, friendIds, limit, offset);
            } catch (Exception e) {
                logProducer.sendLog("post-service", "ERROR", "Failed to refresh cache async: " + e);
            }
        });
    }

    // Load dữ liệu từ DB + Redis, gộp, sort, rồi lưu cache
    private List<PostResponse> loadAndCache(String cacheKey, String userId, List<String> friendIds, int limit, int offset) {
        // Gọi stored procedure từ PostgreSQL
        List<PostResponse> dbPosts = jdbcTemplate.query(
                "SELECT * FROM get_newsfeed_posts(?, ?, ?, ?)",
                new Object[]{userId, friendIds.toArray(new String[0]), limit, offset},
                (rs, rowNum) -> postNewFeedMapperService.mapRowToPostNewFeedResponse(rs)
        );

        // Lấy danh sách trending post từ Redis - nên tối ưu phần này nếu được
        List<String> keys = scanKeys("trending:post:*");
        List<PostResponse> trendingPosts = new ArrayList<>();
        for (String key : keys) {
            String json = redisTemplate.opsForValue().get(key);
            if (json != null) {
                try {
                    PostResponse post = objectMapper.readValue(json, PostResponse.class);
                    trendingPosts.add(post);
                } catch (JsonProcessingException e) {
                    logProducer.sendLog(
                            "post-service",
                            "ERROR",
                            "Failed to parse Json trending post: " + e
                    );
                }
            }
        }

        // Gộp 2 danh sách
        List<PostResponse> combined = new ArrayList<>();
        combined.addAll(trendingPosts);
        combined.addAll(dbPosts);

        // Sort theo createdAt giảm dần
        combined = combined.stream()
                .filter(p -> p != null && p.getCreatedAt() != null)
                .sorted(Comparator.comparingLong(PostResponse::getCreatedAt).reversed())
                .collect(Collectors.toList());

        CachedFeed cachedFeed = new CachedFeed();
        cachedFeed.posts = combined;
        cachedFeed.updateTime = System.currentTimeMillis();

        try {
            String json = objectMapper.writeValueAsString(cachedFeed);
            redisTemplate.opsForValue().set(cacheKey, json, Duration.ofMillis(HARD_TTL_MS));
        } catch (JsonProcessingException e) {
            logProducer.sendLog("post-service", "ERROR", "Failed to write cached feed JSON: " + e);
        }

        return combined;
    }

    // Scan keys Redis
    private List<String> scanKeys(String pattern) {
        ScanOptions options = ScanOptions.scanOptions().match(pattern).count(100).build();
        Cursor<byte[]> cursor = redisTemplate.getConnectionFactory()
                .getConnection()
                .scan(options);

        List<String> result = new ArrayList<>();
        while (cursor.hasNext()) {
            result.add(new String(cursor.next(), StandardCharsets.UTF_8));
        }
        try {
            cursor.close();
        } catch (Exception e) {
            logProducer.sendLog("post-service", "WARN", "Failed to close Redis cursor: " + e);
        }
        return result;
    }

}
