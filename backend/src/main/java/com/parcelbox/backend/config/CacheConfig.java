package com.parcelbox.backend.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCache;
import org.springframework.cache.support.SimpleCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.concurrent.TimeUnit;

@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        SimpleCacheManager manager = new SimpleCacheManager();
        manager.setCaches(List.of(
            build("countries",    60, 200),
            build("pricing",      30, 500),
            build("settings",     30, 100),
            build("couriers",    120, 200),
            build("cms-pages",    30, 100),
            build("hero-banners", 60, 50),
            build("coupons",      30, 200),
            build("dashboard",     5, 10),
            build("faqs",         60, 100)
        ));
        return manager;
    }

    private CaffeineCache build(String name, long ttlMinutes, int maxSize) {
        return new CaffeineCache(name,
            Caffeine.newBuilder()
                .expireAfterWrite(ttlMinutes, TimeUnit.MINUTES)
                .maximumSize(maxSize)
                .build());
    }
}
